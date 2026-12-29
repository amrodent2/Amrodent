import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import handler from '../api/crm.js';
import receiveWebsiteLead from '../api/appointments.js';
import * as tracking from '../lib/lead-attribution.js';

const id='123400000000000007', ad='123400000000000009', adset='123400000000000008';
const utm={utm_source:'ig',utm_medium:'paid_social',utm_campaign:id,utm_term:adset,utm_content:ad};
const value=tracking.bridgeCampaign(utm);
const today='2026-12-28';
const testContact='0500000000';
const websiteHeader='id date name phone area source campaign status owner next appointment notes'.split(' ');
const formHeader='id created_time ad_id ad_name adset_id adset_name campaign_id campaign_name form_id form_name is_organic platform visit_intent callback_time full_name phone_number city lead_status Priority'.split(' ');
const form=(p,day=today,organic='false')=>['l:1234567890123456',day,'ag:'+ad,'','as:'+adset,'','c:'+id,'Campaign','','',organic,'fb','','','Example',p,'','created'];
const web=(p,tag=value)=>['AMD-FF0000000000000000000000',today,'Example',p,'','Website',tag,'new','','','','private'];
const feed=(title,values)=>({range:"'"+title+"'!A1:Z1000",values});
const meta='AmroDent | ירושלים | הגעה למרפאה | 2027 (2)';
const readCode=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const backend=readCode('../api/crm.js');
const ctx=vm.createContext({...tracking,STATUSES:['new','contacted','booked','arrived','no_show','closed'],URLSearchParams});
vm.runInContext(backend.slice(backend.indexOf('const s=x=>'),backend.indexOf('async function fullPut(')),ctx);
async function simulate(forms,webs,existing=[]){
 const main=[feed(meta,[formHeader,...forms]),feed('Website Leads',[websiteHeader,...webs])];
 const records=JSON.stringify(main);
 const current=JSON.stringify(existing);
 ctx.tabs=async()=>[];
 ctx.readSources=async()=>main;
 ctx.readMetaForm=async()=>({state:"not_configured",rows:[]});
 ctx.mergeMetaForm=()=>{};
 ctx.read=async(_,id)=>id==='source'?main:[feed('Updates',[[]])];
 ctx.fullHistory=async()=>({revision:'0',state:{leads:existing}});
 const result=await ctx.fullGet({source:'source'});
 assert.equal(JSON.stringify(main),records);
 assert.equal(JSON.stringify(existing),current);
 assert.equal(result.state.tracking,undefined);
 return result;
}
test('bridge preserves all IDs as text and ignores partial, unrelated and malformed tags',()=>{
 assert.ok(value.length<=120);
 assert.deepEqual(tracking.websiteAttribution(value),{campaign:id,adset,ad,source:'ig'});
 for(const changes of [{utm_source:'google'},{utm_medium:'organic'},{utm_term:''},{utm_content:'{{ad.id}}'},{utm_campaign:'short'},{utm_campaign:value}]){
  assert.equal(tracking.websiteAttribution(tracking.bridgeCampaign({...utm,...changes})),null);
 }
 assert.equal(tracking.bridgeCampaign({utm_campaign:'unrelated'}),'unrelated');
 assert.equal(tracking.intakeDay('2026-12-27T16:50:00-08:00','2026-12-27'),today);
});
test('real merge methods read suffixed form tab, preserve admin state and avoid duplicate ad credit',async()=>{
 const followup={id:'example',phone:testContact,name:'Example',status:'arrived',date:today,notes:'protected',owner:'office'};
 const incoming=form('p:+972500000000');
 const result=await simulate([incoming,incoming,form('00972500000001')],[web('0500000002')],[followup]);
 assert.equal(result.state.leads.length,3);
 assert.equal(result.state.leads.find(x=>x.phone===testContact).notes,'protected');
 assert.equal(result.state.leads.find(x=>x.phone===testContact).status,'arrived');
 assert.equal(result.state.leads.find(x=>x.phone==='0500000002').campaign,id);
 const {rows}=result.tracking;
 assert.equal(rows.length,2);
 const item=rows.find(x=>x.channel==='form');
 assert.deepEqual([item.total,item.matched,item.contacted,item.booked,item.arrived],[2,2,1,1,1]);
 assert.equal(rows.find(x=>x.channel==='web').ad,ad);
 assert.doesNotMatch(JSON.stringify(result.tracking),/protected|Example|private|office|050000000|972500000|phone|notes|name|l:123456/);
});
test('organic, missing tags and ties have no ad credit. Earlier bookings are not assigned to new ads',async()=>{
 const old={id:'old',phone:testContact,name:'Example',status:'arrived',date:'2026-11-10'};
 const r=await simulate([form(testContact),form('0500000001',today,'true'),form('0500000002'),form('0500000003','2026-12-27')],[web('0500000002'),web('0500000003'),web('0500000004','')],[old]);
 const a=r.tracking.rows;
 assert.equal(a.reduce((n,x)=>n+x.total,0),5);
 assert.equal(a.filter(x=>x.ad).reduce((n,x)=>n+x.total,0),2);
 assert.equal(a.find(x=>x.channel==='mixed').total,1);
 assert.equal(a.find(x=>x.day===today&&x.ad).matched,0);
 assert.equal(a.reduce((n,x)=>n+x.arrived,0),0);
});
test('same-day web and form receipts survive a tie, read duplicates and a returning number',async()=>{
 const original=form(testContact,'2026-11-15');
 const again=form(testContact);
 again[0]='l:1234567890123457';
 const another=web(testContact,'');
 another[0]='AMD-100000000000000000000002';
 const a=web(testContact);
 const r=await simulate([original,again,again],[a,another,a]);
 assert.equal(r.state.leads.length,1);
 assert.equal(r.tracking.rows.length,1);
 assert.equal(r.tracking.rows[0].day,'2026-11-15');
 const received=r.tracking.receipts.filter(x=>x.day===today);
 assert.equal(received.length,3);
 assert.equal(received.filter(x=>x.ad===ad).length,2);
 assert.equal(received.reduce((n,r)=>n+r.total,0),3);
 assert.equal(received.find(x=>!x.ad).channel,'web');
 assert.doesNotMatch(JSON.stringify(received),/AMD-|1234567890123457|Example|0500000|notes|phone/);
 const tied=await simulate([again],[a]);
 assert.equal(tied.tracking.rows[0].channel,'mixed');
 assert.equal(tied.tracking.receipts.length,2);
 const rejected=web(testContact);
 rejected[0]='not-a-receipt';
 const self=web(testContact);
 self[2]='AmroDent';
 assert.equal((await simulate([],[rejected,self])).tracking.receipts.length,0);
});
test('website confirmation requires an exact receipt and sends tags only to the clinic bridge',async t=>{
 const original={...process.env};
 process.env.GOOGLE_SHEETS_WEBHOOK_URL='https://script.google.com/macros/s/example/exec';
 process.env.WEBSITE_WRITE_KEY='x'.repeat(40);
 t.after(()=>{for(const k of ['GOOGLE_SHEETS_WEBHOOK_URL','WEBSITE_WRITE_KEY']){
   if(original[k]===undefined)delete process.env[k];else process.env[k]=original[k];
 }});
 const req={method:'POST',headers:{origin:'https://www.amrodent.co.il','content-type':'application/json'},
  body:{fullName:'Example',phone:testContact,consent:true,utm:{...utm,fbclid:'discard'}}};
 const res={setHeader(){},status(code){this.code=code;return this},json(body){this.body=body}};
 const writes=[];
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  assert.equal(url.href,process.env.GOOGLE_SHEETS_WEBHOOK_URL);
  const {entry}=JSON.parse(opts.body);
  writes.push(entry);
  return Response.json({ok:true,id:writes.length===1?'mismatch':entry.id});
 });
 t.mock.method(console,'error',()=>{});
 await receiveWebsiteLead(req,res);
 assert.equal(res.code,502);
 assert.equal(res.body.ok,false);
 assert.equal(res.body.referenceId,undefined);
 await receiveWebsiteLead(req,res);
 assert.equal(res.code,200);
 assert.equal(writes.length,2);
 assert.equal(writes[1].utm.utm_campaign,value);
 assert.equal(writes[1].utm.fbclid,undefined);
 assert.equal(res.body.referenceId,writes[1].id);
 const row=web(testContact,writes[1].utm.utm_campaign);
 row[0]=res.body.referenceId;
 const {tracking:report}=await simulate([],[row,row]);
 assert.deepEqual(report.receipts,[{channel:'web',day:today,campaign:id,adset,ad,network:"ig",total:1}]);
});
test('render Arabic and Hebrew with isolated period controls and no contact fields',async()=>{
 const r=await simulate([form(testContact)],[web('0500000002')]);
 const stub=()=>{};
 const el={classList:{add:stub,contains:()=>false,toggle:stub,remove:stub},addEventListener:stub,style:{},dataset:{},setAttribute:stub,querySelectorAll:()=>[],appendChild:stub};
 const ui=vm.createContext({document:{body:el,documentElement:el,createElement:()=>el,querySelector:()=>el,querySelectorAll:()=>[],addEventListener:stub},window:{addEventListener:stub},navigator:{},location:{hash:'#campaigns'},URL,URLSearchParams,Intl,addEventListener:stub,setTimeout:stub,setInterval:stub,localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},queueMicrotask:stub,report:r.tracking});
 const code=readCode('../public/crm-full/app.js').split('$("#newLead").disabled=true;init();')[0];
 vm.runInContext(code,ui);
 ui.Date=class extends Date { constructor(...args){super(...(args.length?args:[today+'T13:00:00Z']))} };
 for(const he of [true,false]){
  const out=vm.runInContext('db.he='+he+';intakeStats=report;intakePeriod="all";reportPanel()',ui);
  assert.ok(out.includes(ad)&&out.includes(id)&&out.includes(adset));
  assert.ok(out.includes(he?'מעקב אחר פניות ממודעות':'تتبّع طلبات الإعلانات'));
  assert.ok(out.includes(he?'פניות שהתקבלו':'الطلبات المستلمة'));
  assert.match(out,/receiptTrend/);
  assert.doesNotMatch(out,/Example|0500000|NaN|undefined/);
  assert.match(vm.runInContext('campaignsPage()',ui),/adReport/);
 }
 const repeat=form(testContact);
 repeat[0]='l:1234567890123457';
 const previous=form(testContact,'2026-10-01');
 previous[6]='c:123400000000000006';
 ui.report=(await simulate([previous,repeat],[web(testContact,'')])).tracking;
 const output=vm.runInContext('db.he=false;intakeStats=report;intakePeriod="all";intakeCampaign="'+id+'";reportPanel()',ui);
 assert.ok(output.includes('value="'+id+'" selected'));
 assert.ok(output.includes('فورم ميتا 1 · الموقع 0'));
 assert.ok(output.includes('ما في طلبات أولى'));
 assert.doesNotMatch(output,/طلبات موقع بدون ربط|NaN|undefined|Example|0500000/);
 const everything=vm.runInContext('intakeCampaign="";reportPanel()',ui);
 assert.ok(everything.includes("طلبات موقع بدون ربط واضح بإعلان"));
 assert.doesNotMatch(vm.runInContext('intakePeriod="1";reportPanel()',ui),/receiptTrend|123400000000000006/);
 ui.report=(await simulate([form(testContact)],[],[{phone:testContact,name:'Example',status:'booked',date:'2026-10-01'}])).tracking;
 for(const he of [true,false]){
  const out=vm.runInContext('db.he='+he+';intakeStats=report;reportPanel()',ui);
  assert.match(out,/1 \/ 1/);
  assert.match(out,/0 \/ 1/);
  assert.ok(out.includes(he?'אין מעקב עם תאריך תואם':'لا توجد متابعة بتاريخ مطابق'));
  assert.doesNotMatch(out,/0 \/ 0|حجز 0|נקבעו 0|NaN|undefined/);
 }
});
test('anonymous requests cannot read tracking or CRM state',async()=>{
 const res={setHeader(){},status(code){this.code=code;return this},json(body){this.body=body}};
 await handler({headers:{host:'www.amrodent.co.il'},query:{action:'full-state'},method:'GET'},res);
 assert.ok([401,503].includes(res.code));
 assert.deepEqual(Object.keys(res.body),['error']);
});

test('discover moved and localized headers, read only intake bodies and reuse metadata per request', async()=>{
 const env=vm.createContext({...tracking,URLSearchParams,STATUSES:['new','contacted','booked','arrived','no_show','closed'],readMetaForm:async()=>({rows:[],state:'not_configured'}),mergeMetaForm(){},sheetPreferences(){return null}});
 vm.runInContext(backend.slice(backend.indexOf('const s=x=>'),backend.indexOf('async function fullPut(')),env);
 const metadata=[],ranges=[];
 const first=form(testContact);
 first[3]='Clinic · א';first[5]='Group';first[7]='Campaign';
 const rows={
  'Leads':[['id','date','name','phone'],['original',today,'Original',testContact,'','Existing','','','arrived','','','','','','','keep']],
  'Website Leads':[websiteHeader,web(testContact)],
  'Other':[[],[],['Name','Phone']],
  'טופס (2)':[[],[],[],[],formHeader,first,first],
  'Second form':[['lead_id','created_time','שם_פרטי','שם_משפחה','מספר_טלפון'],['l:123400000000000019',today,'First','Last','p:+972500000001']],
  'Third form':[['id','وقت الإنشاء','الاسم الأول','اسم العائلة','رقم الهاتف'],['l:123400000000000018',today,'First','Last','00972500000002'],['l:123400000000000017',today,'<test lead: dummy data>','','0500000003']],
  'Updates':[[]],
 };
 env.google=async(url,token,options)=>{
  assert.equal(options,undefined);
  const query=new URL(url).searchParams;
  if(query.has('fields')){
   const source=url.includes('/source?');
   metadata.push(source?'source':'storage');
   return {sheets:Object.keys(rows).filter(t=>source?t!=='Updates':t==='Updates').map(title=>({properties:{title,gridProperties:{rowCount:500,columnCount:26}}}))};
  }
  return {valueRanges:query.getAll('ranges').map(range=>{
   ranges.push(range);
   const key=range.split("'")[1];
   return {range,values:rows[key].slice(0,range.endsWith('Z5')?5:500)};
  })};
 };
 const r=await env.fullGet({source:'source',storage:'storage'},'mock');
 assert.deepEqual(metadata.sort(),['source','storage']);
 assert.deepEqual(ranges.filter(x=>x.includes("'Other'")),["'Other'!A1:Z5"]);
 assert.equal(r.state.leads.length,3);
 const x=r.state.leads.find(v=>v.phone===testContact);
 assert.equal(x.status,'arrived');assert.equal(x.name,'Original');assert.equal(x.notes,'keep');
 assert.equal(x.websiteRef,web(testContact)[0]);
 assert.equal(r.state.leads.filter(v=>v.name==='First Last').length,2);
 assert.equal(r.tracking.metaFeeds,3);
 assert.equal(r.tracking.labels[ad],'Clinic · א');
 assert.equal(r.tracking.receipts.reduce((n,x)=>n+x.total,0),4);
 assert.doesNotMatch(JSON.stringify(r.tracking),/keep|First Last|Original|05000000|dummy data/);
});
test('omit contacts and phone-like strings from ad labels',async()=>{
 const row=form(testContact);
 row[3]=testContact;row[5]='test@example.org';row[7]=row[14];
 const report=(await simulate([row],[])).tracking;
 assert.equal(Object.keys(report.labels).length,0);
});
