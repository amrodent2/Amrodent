import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import handler from '../api/crm.js';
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
test('render Arabic and Hebrew with isolated period controls and no contact fields',async()=>{
 const r=await simulate([form(testContact)],[web('0500000002')]);
 const stub=()=>{};
 const el={classList:{add:stub,contains:()=>false,toggle:stub,remove:stub},addEventListener:stub,style:{},dataset:{},setAttribute:stub,querySelectorAll:()=>[],appendChild:stub};
 const ui=vm.createContext({document:{body:el,documentElement:el,createElement:()=>el,querySelector:()=>el,querySelectorAll:()=>[],addEventListener:stub},window:{addEventListener:stub},navigator:{},location:{hash:'#campaigns'},URL,URLSearchParams,Intl,addEventListener:stub,setTimeout:stub,setInterval:stub,localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},queueMicrotask:stub,report:r.tracking});
 const code=readCode('../public/crm-full/app.js').split('$("#newLead").disabled=true;init();')[0];
 vm.runInContext(code,ui);
 for(const he of [true,false]){
  const out=vm.runInContext('db.he='+he+';intakeStats=report;intakePeriod="all";reportPanel()',ui);
  assert.ok(out.includes(ad)&&out.includes(id)&&out.includes(adset));
  assert.ok(out.includes(he?'מעקב אחר פניות ממודעות':'تتبّع طلبات الإعلانات'));
  assert.doesNotMatch(out,/Example|0500000|NaN|undefined/);
  assert.match(vm.runInContext('campaignsPage()',ui),/adReport/);
 }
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
