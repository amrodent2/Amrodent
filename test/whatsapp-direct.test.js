import test from 'node:test';
import assert from 'node:assert/strict';
import {whatsapp,reserveWhatsApp} from '../lib/whatsapp-direct.js';
import crm from '../api/crm.js';

function setup(){
 const env={WHATSAPP_WABA_ID:'1234512345001',WHATSAPP_PHONE_NUMBER_ID:'1234512345002',WHATSAPP_ACCESS_TOKEN:'fake-test-only',
 WHATSAPP_APP_ID:'1234512345003',WHATSAPP_BUSINESS_PHONE:'972500002004',WHATSAPP_TEMPLATE_NAME:'service_info',
 WHATSAPP_TEMPLATE_LANGUAGE:'he',WHATSAPP_ENABLE_SEND:'true'};
 const lead={id:'example-id',name:'Fixture',phone:'0500000000',notes:'excluded',status:'contacted'};
 const snapshot={revision:'0',leads:[lead]};
 const t={id:'321654987',name:'service_info',language:'he',category:'UTILITY',status:'APPROVED',components:[{type:'BODY',text:'תודה על פנייתך'}]};
 const phone={id:env.WHATSAPP_PHONE_NUMBER_ID,display_phone_number:'+972 50 000 2004',is_on_biz_app:true,platform_type:'CLOUD_API',status:'CONNECTED'};
 const subscribed={whatsapp_business_api_data:{id:env.WHATSAPP_APP_ID}};
 const calls=[],reservations=new Set(),sent=[];
 const ctx={env,key:'test-only-ephemeral-key',latest:async()=>snapshot,
  reserve:async(day,stamp)=>{if(reservations.has(day)||reservations.has(stamp))return false;reservations.add(day);reservations.add(stamp);return true},
  request:async(url,opts)=>{
   assert.equal(url.hostname,'graph.facebook.com');
   assert.equal(url.searchParams.get('access_token'),null);
   assert.equal(opts.redirect,'error');
   calls.push(url.pathname);
   const path=url.pathname.split('/').at(-1);
   const res=x=>({ok:true,json:async()=>x});
   if(path==='messages'){
    assert.equal(opts.method,'POST');
    sent.push(JSON.parse(opts.body));
    return res({messaging_product:'whatsapp',messages:[{id:'wamid.testing',message_status:'accepted'}]});
   }
   assert.equal(opts.method,'GET');
   if(path==='phone_numbers')return res({data:[{id:env.WHATSAPP_PHONE_NUMBER_ID,display_phone_number:env.WHATSAPP_BUSINESS_PHONE}]});
   if(path===env.WHATSAPP_PHONE_NUMBER_ID)return res(phone);
   if(path==='subscribed_apps')return res({data:[subscribed]});
   if(path==='message_templates')return res({data:[t]});
   throw Error('Unexpected route');
  }};
 const invoke=(name,body={},method='POST')=>whatsapp('full-whatsapp-'+name,{method,body,headers:{'content-type':'application/json'}},ctx);
 const ref={leadId:lead.id,revision:'0'};
 const preview=()=>invoke('prepare',ref);
 const confirm=ticket=>invoke('send-template',{...ref,ticket,optIn:true,confirm:true});
 return {env,lead,snapshot,t,phone,subscribed,ctx,calls,sent,invoke,preview,confirm,ref};
}
test('Owner-only routes reject anonymous requests before reading any service',async t=>{
 for(const k of ['CRM_GOOGLE_CLIENT_ID','CRM_GOOGLE_CLIENT_SECRET','CRM_SESSION_SECRET','CRM_STORAGE_SHEET','CRM_SOURCE_SHEET']){
  const prev=process.env[k];process.env[k]=k.repeat(4);t.after(()=>{if(prev===undefined)delete process.env[k];else process.env[k]=prev});
 }
 t.mock.method(globalThis,'fetch',async()=>{throw Error('No service calls')});
 for(const action of ['status','test','prepare','send-template']){
  let status;
  await crm({query:{action:'full-whatsapp-'+action},method:action==='status'?'GET':'POST',headers:{host:'www.amrodent.co.il',origin:'https://www.amrodent.co.il'}},
    {setHeader(){},status(x){status=x;return this},json(){}});
  assert.equal(status,401);
 }
 assert.equal(fetch.mock.calls.length,0);
});
test('No fallback from missing credentials or diagnostic GET to a send',async()=>{
 const f=setup();
 delete f.env.WHATSAPP_ACCESS_TOKEN;
 assert.deepEqual((await f.invoke('status',{},'GET')).data,{configured:false,sendEnabled:false});
 assert.equal((await f.invoke('test')).status,503);
 assert.equal((await f.invoke('prepare',f.ref,'GET')).status,405);
 assert.equal((await f.invoke('test',{to:'forbidden'})).status,400);
 assert.equal(f.calls.length,0);
});
test('Require both platforms, the clinic number, the subscribed app, approved plain utility template and enable flag',async()=>{
 for(const change of [
  f=>f.phone.is_on_biz_app=false,f=>f.phone.platform_type='ON_PREMISE',f=>f.phone.status='OFFLINE',
  f=>f.phone.display_phone_number='other',f=>f.subscribed.whatsapp_business_api_data.id='00000000',
  f=>f.t.language='fr',f=>f.t.status='PAUSED',f=>f.t.category='MARKETING',f=>f.t.components.push({type:'HEADER'}),
  f=>f.t.components[0].text='Hi {{1}}',f=>f.env.WHATSAPP_ENABLE_SEND='false'
 ]){
  const f=setup();change(f);
  assert.equal((await f.invoke('test')).data.sendEnabled,false);
  assert.equal((await f.preview()).status,409);assert.equal(f.sent.length,0);
 }
});
test('Preview and diagnostics never send or disclose tokens, no automatic retries or duplicate sends',async()=>{
 const f=setup(),check=await f.invoke('test');
 assert.equal(check.data.sendEnabled,true);
 assert.equal(JSON.stringify(check.data).includes(f.env.WHATSAPP_ACCESS_TOKEN),false);
 const p=await f.preview();
 assert.equal(p.data.template.body,f.t.components[0].text);
 assert.equal(p.data.recipient,'972500000000');assert.equal(f.sent.length,0);
 assert.equal((await f.invoke('send-template',{...f.ref,ticket:p.data.ticket,confirm:true,optIn:false})).status,400);
 assert.equal((await f.invoke('send-template',{...f.ref,ticket:p.data.ticket,confirm:true,optIn:true,to:'other'})).status,400);
 assert.deepEqual((await f.confirm(p.data.ticket)).data,{accepted:true});
 assert.equal((await f.confirm(p.data.ticket)).status,409);
 assert.deepEqual(f.sent,[{messaging_product:'whatsapp',recipient_type:'individual',to:'972500000000',type:'template',
  template:{name:'service_info',language:{code:'he'}}}]);
});
test('Recheck contact, revision, consent, template, phone and expiry on confirmation',async t=>{
 const start=Date.now();let clock=start;t.mock.method(Date,'now',()=>clock);
 for(const change of [f=>f.lead.doNotContact=true,f=>f.lead.status='closed',f=>f.lead.phone='0500000001',f=>f.snapshot.leads.push({...f.lead,id:'another'}),
  f=>f.snapshot.revision='stale',f=>f.t.components[0].text='new body',f=>f.phone.is_on_biz_app=false,
  f=>f.env.WHATSAPP_ENABLE_SEND='false',()=>clock+=180000]){
  const f=setup(),p=await f.preview();change(f);
  assert.equal((await f.confirm(p.data.ticket)).status,409);
  assert.equal(f.sent.length,0);
 }
});
test('A timeout after submission never becomes a success and the reservation blocks automatic resubmission',async()=>{
 const f=setup(),request=f.ctx.request;let attempts=0;
 f.ctx.request=async(url,opts)=>{if(opts.method==='POST'){attempts++;throw Error('lost response')}return request(url,opts)};
 const p=await f.preview();
 assert.equal((await f.confirm(p.data.ticket)).status,502);
 assert.equal((await f.confirm(p.data.ticket)).status,409);
 assert.equal(attempts,1);
});
test('Only the earliest reservation wins and row identity must be verified',async()=>{
 const rows=[],tabs=[];
 const store={list:async()=>tabs,create:async title=>tabs.push({title}),append:async(title,values)=>{
  rows.push(...values);const i=rows.length;
  return {updates:{updatedRange:"'WA Send Guards'!A"+i+":B"+i,updatedRows:1,updatedCells:2}}
 },read:async(title,n)=>({values:rows.slice(0,n)})};
 assert.equal(await reserveWhatsApp('day','ticket',store),true);
 assert.equal(await reserveWhatsApp('day','second',store),false);
 assert.equal(await reserveWhatsApp('different','ticket',store),false);
 assert.equal(await reserveWhatsApp('another','third',store),true);
 assert.equal(await reserveWhatsApp('more','fourth',{...store,read:async()=>({values:[]})}),false);
});
