import test from 'node:test';
import assert from 'node:assert/strict';
import {metaAds} from '../lib/meta-ads.js';
import handler from '../api/crm.js';

const account='9100112233', campaign='9100990044', unrelated='9100445588';
Object.assign(process.env,{META_AD_ACCOUNT_ID:account,META_MANAGED_CAMPAIGN_IDS:campaign, META_ADS_ACCESS_TOKEN:'test-only'});
const accountView={account_id:account,id:'act_'+account,currency:'ILS',account_status:1,name:'Demo'};
const sample={id:campaign,account_id:account,name:'Example',effective_status:'ACTIVE',status:'ACTIVE'};
let calls=[],responses=[];
globalThis.fetch=async(url,opts)=>{
  assert.equal(url.origin,'https://graph.facebook.com');
  assert.equal(opts.redirect,'error');
  assert.equal(url.searchParams.has('access_token'),false);
  assert.equal(opts.headers.Authorization,'Bearer test-only');
  calls.push([url.pathname,opts.method||'GET',opts.body?.toString()]);
  const response=responses.shift();
  if(!response)throw Error('No mock');
  return {ok:!response.error,json:async()=>response};
};
const run=(name,body={},method='POST')=>metaAds('full-meta-'+name,{method,body,headers:{'content-type':'application/json'}});
const pause={campaignId:campaign,confirm:true};
test('CRM rejects unauthenticated access to each route',async()=>{
 Object.assign(process.env,{CRM_GOOGLE_CLIENT_ID:'test',CRM_GOOGLE_CLIENT_SECRET:'test',CRM_SESSION_SECRET:'test'.repeat(14),CRM_SOURCE_SHEET:'source',CRM_STORAGE_SHEET:'storage'});
 for(const action of ['status','campaigns','test','pause']){
  let code;
  const res={setHeader(){},status(n){code=n;return this},json(){}};
  await handler({method:'POST',query:{action:'full-meta-'+action},body:pause,headers:{host:'www.amrodent.co.il',origin:'https://www.amrodent.co.il'}},res);
  assert.equal(code,401);
 }
 assert.equal(calls.length,0);
});
test('No credential, no API connection or leaked credential',async()=>{
 delete process.env.META_ADS_ACCESS_TOKEN;
 assert.equal((await run('status',{},'GET')).data.configured,false);
 assert.equal((await run('campaigns')).status,503);
 process.env.META_ADS_ACCESS_TOKEN='test-only';
 const r=await run('status',{},'GET');
 assert.equal(r.data.configured,true);
 assert.equal(r.data.canActivate,false);
 assert(!JSON.stringify(r).includes('test-only'));
 assert.equal(calls.length,0);
});
test('Refuse extra payloads, unauthorized campaigns, activation, GET and missing consent',async()=>{
 for(const bad of [{...pause,confirm:false},{...pause,status:'ACTIVE'},{...pause,campaignId:unrelated},{...pause,campaignId:'12345/ads'}])
   assert.equal((await run('pause',bad)).status,403);
 assert.equal((await run('activate',pause)).status,404);
 assert.equal((await run('pause',pause,'GET')).status,405);
 assert.equal((await run('campaigns',{phone:'example'})).status,400);
 assert.equal(calls.length,0);
});
test('Only the configured account is visible and only approved campaigns can be paused',async()=>{
 responses=[accountView,{data:[{...sample,extra:'privateField'},{...sample,id:unrelated},{...sample,account_id:'55555'}],paging:{next:'privateURL'}}];
 const r=await run('campaigns');
 assert.equal(r.status,200);assert.deepEqual(r.data.campaigns.map(x=>[x.id,x.canPause]),[[campaign,true],[unrelated,false]]);
 assert.equal(r.data.campaigns[0].id,campaign);
 assert(!JSON.stringify(r).includes('private'));assert(r.data.partial);
 assert(calls.every(c=>c[1]==='GET'));
});
test('No changes for wrong account, wrong currency, archived, paused or API error',async()=>{
 calls=[];
 for(const results of [[{...accountView,account_id:'12345'}],[{...accountView,currency:'USD'}],[accountView,{...sample,account_id:'12345'}],[accountView,{...sample,status:'ARCHIVED'}],[accountView,{error:{message:'private'}}]]){
  responses=results;
  const r=await run('pause',pause);
  assert(r.status>=400);
  assert(!JSON.stringify(r).includes('private'));
 }
 responses=[accountView,{...sample,status:'PAUSED'}];
 assert.equal((await run('pause',pause)).data.changed,false);
 assert(calls.every(c=>c[1]==='GET'));
});
test('Only PAUSED is sent, readback required, no automatic repeat on failure',async()=>{
 for(const status of ['ACTIVE','PAUSED']){
  calls=[];responses=[accountView,sample,{success:true},{...sample,status}];
  const r=await run('pause',pause);
  assert.equal(r.status,status==='PAUSED'?200:502);
  assert.equal(calls.length,4);
  assert.deepEqual(calls.filter(c=>c[1]==='POST'),[['/v25.0/'+campaign,'POST','status=PAUSED']]);
 }
});
