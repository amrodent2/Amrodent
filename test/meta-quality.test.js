import test from 'node:test';
import assert from 'node:assert/strict';
import {qualityView,qualifyOne} from '../lib/meta-quality.js';
import {PAGE,ACCOUNT} from '../lib/meta-lead-routes.js';

// Synthetic receipts only. No Google or Meta requests.
process.env.META_LEAD_PAGE_ID=PAGE;
process.env.META_AD_ACCOUNT_ID=ACCOUNT;
const routes=[
 [61449394,'AmroDent | תיאום ביקור בירושלים | 5179 | 2027 (3)','52566511248658','2988096548242623'],
 [1863779509,'AmroDent | 02 | תיאום ביקור בירושלים | 2027','52566511249658','1238284678528172']
];
function fixture(){
 const main=routes.map(([sheetId,title,campaign,form],i)=>({
  sheetId,range:"'"+title+"'!A1:Z100",
  values:[
   ['id','created_time','ad_id','ad_name','adset_id','adset_name','campaign_id','campaign_name','form_id','form_name','is_organic','platform','','',i?'שם_מלא':'full_name',i?'מספר_טלפון':'phone_number','city','lead_status'],
   ['l:888888888880'+i,'2027-01-01T13:21:00+02:00','ag:999999999990'+i,'בדיקה','','','c:'+campaign,'Example','f:'+form,'','false','fb','','','Fixture '+i,'p:000000000'+i,'','CREATED']
  ]
 }));
 const leads=main.map(({values},i)=>({id:'contact'+i,name:values[1][14],phone:values[1][15].slice(2),date:'2027-01-01',status:i?'arrived':'booked',notes:'private'}));
 const writes=[],reads=[];
 const ctx={key:'synthetic-key',source:'synthetic-source',phone:s=>s,validName:s=>!!s,
  latest:async()=>({main,leads}),
  get:async path=>{
   reads.push(path);
   const q=new URL(path,'https://example.invalid').searchParams;
   assert.equal(q.get('valueRenderOption'),'FORMULA');
   const ranges=q.getAll('ranges');
   const tab=main.find(t=>ranges[0]===t.range.split('!')[0]+'!A1:Z1');
   assert.equal(ranges[1],tab.range.split('!')[0]+'!A2:R2');
   return {valueRanges:tab.values.map(row=>({values:[[...row]]}))};
  },
  replace:async body=>{
   writes.push(body);
   const change=body.requests[0].findReplace;
   const t=main.find(t=>t.sheetId===change.range.sheetId);
   assert.equal(t.values[1][17],'CREATED');
   t.values[1][17]=change.replacement;
   return {replies:[{findReplace:{occurrencesChanged:1}}]};
  }};
 const view=()=>qualityView(main,leads,ctx);
 const args=(i=0)=>({ref:view().items[i].ref,confirm:true});
 return {main,leads,writes,reads,ctx,view,args};
}
for(const i of [0,1])test('Owner confirms one new paid receipt, fixed cell and verified replay, form '+i,async t=>{
 t.mock.method(Date,'now',()=>Date.parse('2027-01-01T11:30:00Z'));
 const f=fixture(),before=structuredClone(f.main);
 const view=f.view(),args=f.args(i);
 assert.equal(view.coverage,true);
 assert.equal(view.items.length,2);
 assert.deepEqual(view.items.map(x=>x.qualified),[false,false]);
 assert.equal(f.writes.length,0);
 assert.deepEqual(Object.keys(view.items[i]).sort(),['id','qualified','ref']);
 assert.match(args.ref,/^[\w-]{43}$/);
 assert.deepEqual(await qualifyOne(args,f.ctx),{status:200,data:{ok:true,changed:true}});
 assert.deepEqual(f.writes,[{requests:[{findReplace:{
  find:'CREATED',replacement:'QUALIFIED',range:{sheetId:routes[i][0],startRowIndex:1,endRowIndex:2,startColumnIndex:17,endColumnIndex:18},
  matchCase:true,matchEntireCell:true,searchByRegex:false,includeFormulas:false
 }}]}]);
 assert.equal(f.reads.length,2);
 before[i].values[1][17]='QUALIFIED';
 assert.deepEqual(f.main,before);
 assert.equal(f.view().items[i].qualified,true);
 assert.deepEqual(await qualifyOne(args,f.ctx),{status:200,data:{ok:true,changed:false}});
 assert.equal(f.writes.length,1);
});
test.beforeEach(t=>{if(!t.name.startsWith('Owner confirms'))t.mock.method(Date,'now',()=>Date.parse('2027-01-01T11:30:00Z'))});
test('No updates without a valid explicit confirmation and exact receipt',async()=>{
 const f=fixture(),args=f.args();
 for(const payload of [null,{},[args],{...args,confirm:false},{...args,row:2},{...args,status:'QUALIFIED'},{...args,ref:'x'.repeat(43)}]){
  assert.ok((await qualifyOne(payload,f.ctx)).status>=400);
 }
 assert.equal(f.writes.length,0);
});
test('Old, organic, synthetic, mismatched, ambiguous, deleted or blocked receipts are ineligible',async()=>{
 for(const mutate of [
  r=>r[1]='2026-12-31T19:00:00Z',r=>r[1]='2028-01-01T09:00:00Z',r=>r[10]='true',
  r=>r[14]='Test Lead',r=>r[12]='<test lead: dummy data>',r=>r[2]='',r=>r[6]=routes[1][2],r=>r[8]=routes[1][3],
  r=>r[17]='TEST',r=>r[17]='',r=>r[17]='=CREATED',(_,f)=>f.leads[0].date='2026-12-31',
  (_,f)=>f.leads[0].doNotContact=true,(_,f)=>f.leads[0].websiteRef='website',
  (_,f)=>f.leads[0].name='Other',(_,f)=>f.leads.shift(),(r,f)=>f.main[1].values[1][15]=r[15],
  (r,f)=>f.main[1].values[1][0]=r[0],(r,f)=>f.main[0].values.push([...r])
 ]){
  const f=fixture(),args=f.args();
  mutate(f.main[0].values[1],f);
  assert.equal((await qualifyOne(args,f.ctx)).status,409);
  assert.equal(f.writes.length,0);
 }
});
test('Missing, moved or inconsistent secondary tab blocks both routes',async()=>{
 for(const mutate of [f=>f.main.pop(),f=>f.main[1].sheetId++,f=>f.main[1].headerOffset=1,
   f=>f.main[1].values[0][16]='lead_status', f=>f.main[1].range="'Copy'!A1:Z99",f=>f.main.push(f.main[1])]){
  const f=fixture(),args=f.args();
  mutate(f);
  assert.deepEqual(f.view(),{coverage:false,items:[]});
  assert.equal((await qualifyOne(args,f.ctx)).status,409);
  assert.equal(f.writes.length,0);
 }
});
test('Never report success on changed row, missing change count or failed readback',async()=>{
 for(const i of [1,2,3]){
  const f=fixture(),args=f.args(),get=f.ctx.get;
  f.ctx.get=async path=>{
   const result=await get(path);
   if(f.reads.length===i)result.valueRanges[1].values[0][0]='l:8888888888889';
   return result;
  };
  if(i===3)f.ctx.replace=async()=>({replies:[]});
  assert.equal((await qualifyOne(args,f.ctx)).status,409);
  assert.equal(f.writes.length,i===2?1:0);
 }
});
