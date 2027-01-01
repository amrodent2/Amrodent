import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {metaAds} from '../lib/meta-ads.js';

const account='2192206848014152',implants='52566511248658',aligners='52566511249658';
const req={method:'POST',headers:{'content-type':'application/json'},body:{}};
const query=(r=req)=>metaAds('full-meta-costs',r);
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Jerusalem'});
const since=new Date(Date.parse(today+'T12:00:00Z')-29*86400000).toISOString().slice(0,10);
const payload={accountId:account,currency:'ILS',since,until:today,partial:false,asOf:new Date().toISOString(),
 campaigns:[{id:implants,spend:190.5},{id:aligners,spend:0}]};
const row={day:since,channel:'form',campaign:implants,ad:'12345678901234',total:3,matched:3,booked:2,arrived:1};
const tracking={asOf:payload.asOf,metaFeeds:2,websiteFeed:false,qualityCoverage:true,rows:[row],receipts:[{...row,total:900}]};
const source=readFileSync(new URL('../public/crm-full/costs.js',import.meta.url),'utf8');
function helpers(overrides={}){
 return runInNewContext(source+'\n;({crmCostRows,campaignCostsPanel,refreshCampaignCosts,clearCampaignCosts})',
 {document:{addEventListener(){},getElementById(){return null}},day:()=>today,hubAllowed:()=>true,
  tr:a=>a,esc:String,intakeStats:tracking,...overrides});
}

test('Owner POST only, fixed Graph reads, no arbitrary fields, no credential fallback',async t=>{
 // Replace the environment rather than copying production configuration.
 const env=process.env;
 process.env={META_AD_ACCOUNT_ID:'act_'+account,META_4152_READ_TOKEN:'mock-read',META_ADS_ACCESS_TOKEN:'mock-other'};
 t.after(()=>{process.env=env});
 let calls=0,accountInfo={account_id:account,currency:'ILS',timezone_name:'Asia/Jerusalem'};
 const first={account_id:account,campaign_id:implants,account_currency:'ILS',date_start:since,date_stop:today,spend:'190.50'};
 let insights={data:[first,{...first,campaign_id:aligners,spend:'0.00'}]};
 const checks=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  calls++;
  checks.push([url,options]);
  return {ok:true,json:async()=>url.pathname.endsWith('/insights')?insights:accountInfo};
 });
 assert.equal((await query({...req,method:'GET'})).status,405);
 assert.equal((await query({...req,body:{campaignId:implants}})).status,400);
 assert.equal((await query({...req,body:'{"since":"2020-01-01"}'})).status,400);
 process.env.META_AD_ACCOUNT_ID='99999';
 assert.equal((await query()).status,503);
 process.env.META_AD_ACCOUNT_ID=account;
 delete process.env.META_4152_READ_TOKEN;
 assert.equal((await query()).status,503);
 process.env.META_4152_READ_TOKEN='mock-read';
 assert.equal(calls,0);
 const response=await query();
 assert.equal(response.status,200);
 const data=response.data;
 assert.equal(data.since,since);
 assert.equal(data.until,today);
 assert.equal(data.partial,false);
 assert.deepEqual(data.campaigns.sort((a,b)=>a.id.localeCompare(b.id)),payload.campaigns);
 assert.equal(calls,2);
 for(const [url,options] of checks){
  assert.equal(url.origin,'https://graph.facebook.com');
  assert.equal(options.method??'GET','GET');
  assert.equal(options.body,undefined);
  assert.equal(options.cache,'no-store');
  assert.equal(options.redirect,'error');
  assert.deepEqual(options.headers,{Authorization:'Bearer mock-read'});
  const params=Object.fromEntries(url.searchParams);
  if(url.pathname.endsWith('/insights')){
   assert.equal(url.pathname,'/v27.0/act_'+account+'/insights');
   assert.deepEqual(params,{fields:'account_id,campaign_id,account_currency,date_start,date_stop,spend',level:'campaign',
    time_range:JSON.stringify({since,until:today}),filtering:JSON.stringify([{field:'campaign.id',operator:'IN',value:[aligners,implants]}]),limit:'100'});
  }else{
   assert.equal(url.pathname,'/v27.0/act_'+account);
   assert.deepEqual(params,{fields:'account_id,currency,timezone_name'});
  }
 }
 for(const bad of [{campaign_id:'99999'},{account_currency:'USD'},{account_id:'9999'},{date_start:'2023-01-01'},{date_stop:'2000-01-01'}]){
  insights={data:[{...first,...bad}]};
  assert.equal((await query()).status,502);
 }
 insights={data:[first,first]};
 assert.equal((await query()).status,502);
 insights={data:[first],paging:{next:'untrusted URL'}};
 assert.ok((await query()).data.campaigns.every(c=>c.spend===null));
 for(const spend of [null,'',-1,'1e2',false,{},'999.999']){
  insights={data:[{...first,spend}]};
  assert.ok((await query()).data.campaigns.every(c=>c.spend===null));
 }
 insights={data:[first]};
 assert.equal((await query()).data.campaigns.find(c=>c.id===aligners).spend,null);
 accountInfo.timezone_name='UTC';
 assert.equal((await query()).status,502);
});

test('Only eligible first-touch aggregates enter cost denominators, including both dates',()=>{
 const {crmCostRows}=helpers();
 const extra={...row,day:today,total:1,matched:1,booked:1,arrived:0};
 const [a,b]=crmCostRows(payload,{...tracking,rows:[row,extra,{...row,campaign:aligners},{...row,campaign:'9999'},
  {...row,day:'2000-01-01'},{...row,day:'2999-01-01'},{...row,channel:'mixed'},{...row,channel:'web'}]},today);
 assert.deepEqual({...a},{id:implants,spend:190.5,total:4,booked:3,arrived:1,perRequest:47.625,perBooking:63.5,perArrival:190.5});
 assert.equal(b.total,3);
 assert.equal(b.perArrival,0);
});

test('No invented zero or unit cost on unknown, incomplete or mismatched inputs',()=>{
 const {crmCostRows}=helpers();
 for(const diff of [{qualityCoverage:false},{qualityCoverage:undefined},{partial:true},{metaFeeds:1},{asOf:'2000-01-01'},{rows:[{...row,matched:1}]}]){
  const [r]=crmCostRows(payload,{...tracking,...diff},today);
  assert.equal(r.total,null);
  assert.equal(r.perRequest,null);
  assert.equal(r.perBooking,null);
  assert.equal(r.perArrival,null);
 }
 const [a,b]=crmCostRows(payload,{...tracking,rows:[{...row,matched:2}]},today);
 assert.equal(a.perRequest,63.5);
 assert.equal(a.perBooking,null);
 assert.equal(a.perArrival,null);
 assert.equal(b.perRequest,null);
 assert.equal(crmCostRows({...payload,partial:true},tracking,today)[0].perRequest,null);
 assert.equal(crmCostRows({...payload,until:'2021-01-01'},tracking,today),null);
 assert.equal(crmCostRows({...payload,currency:'USD'},tracking,today),null);
});
test('On demand, same-origin helper receives only an empty body, lock invalidates in-flight reads',async()=>{
 let finish,call;
 const h=helpers({api:(path,body)=>{call={path,body};return new Promise(resolve=>{finish=resolve})}});
 assert.ok(!h.campaignCostsPanel().includes(implants));
 assert.equal(call,undefined);
 const pending=h.refreshCampaignCosts();
 assert.equal(call.path,'full-meta-costs');
 assert.deepEqual(Object.keys(call.body),[]);
 h.clearCampaignCosts();finish(payload);await pending;
 assert.ok(!h.campaignCostsPanel().includes(implants));
 const ready=h.refreshCampaignCosts();finish(payload);await ready;
 assert.ok(h.campaignCostsPanel().includes('190.50'));
 h.clearCampaignCosts();
 assert.ok(!h.campaignCostsPanel().includes(implants));
});
