import test from 'node:test';
import assert from 'node:assert/strict';
import {smileVisit} from '../public/smile/attribution.js';
import {bridgeCampaign, websiteAttribution, smileAttribution, intakeReport} from '../lib/lead-attribution.js';
import {smileHistory} from '../lib/smile-receipts.js';
import intake from '../api/appointments.js';

const path='/smile/maya', campaign='52566587336858', adset='52566587336658', ad='52566587337058';
const dynamic='?utm_source=ig&utm_medium=paid_social&utm_campaign='+campaign+'&utm_term='+adset+'&utm_content='+ad;
const packed=(p,q)=>{const {sourcePage,utm}=smileVisit(p,q);return bridgeCampaign(utm,sourcePage)};
test('both ad links identify Maya with or without dynamic Meta tags',()=>{
 for(const [p,q,source] of [[path,'','meta'],[path+'/','?fbclid=opaque','meta'],[path,dynamic,'ig'],['/smile/',dynamic,'ig'],[path,'?utm_source=fb&utm_campaign={{campaign.id}}&utm_content={{ad.id}}','fb']]){
  const value=packed(p,q);
  assert.deepEqual(websiteAttribution(value),{campaign,adset,ad,source});
  assert.match(smileAttribution(value).adName,/Maya/);
  assert.equal(value.length<=120,true);
 }
});
test('unmarked and shared visits cannot inherit the previous paid attribution',()=>{
 for (const q of ['', '?fbclid=opaque','?utm_source=fb','?utm_source=share','?utm_medium=paid_social&utm_content=bad']){
  const v=packed('/smile/',q);
  assert.ok(!smileAttribution(v).ad);
  assert.equal(websiteAttribution(v),null);
 }
 assert.equal(packed(path,'?utm_source=share'),'smile_jerusalem_share');
 assert.equal(smileAttribution('meta:v1:122233344455:222233344455:322233344455:fb'),null);
 assert.equal(bridgeCampaign({utm_campaign:'plain_website'},'/other/'),'plain_website');
 assert.equal(bridgeCampaign(smileVisit('/smile/',dynamic).utm,'/other/'),'meta:v1:'+campaign+':'+adset+':'+ad+':ig');
});
test('new creatives keep their own IDs and other campaigns do not get the Maya label',()=>{
 const other='52566587338888', v=packed(path,dynamic.replace(ad,other));
 assert.equal(smileAttribution(v).ad,other);
 assert.ok(!smileAttribution(v).adName);
 const partial=packed('/smile/','?utm_medium=paid_social&ad_id='+other);
 assert.equal(smileAttribution(partial).ad,other);
 assert.equal(websiteAttribution(partial),null);
 assert.ok(!smileAttribution(packed(path,dynamic.replace(campaign,other))).ad);
 assert.equal(smileAttribution('smile:v1:'+campaign+':'+adset+':'+ad+':<x>'),null);
});
test('same phone with two ad clicks keeps both receipts through the bridge, but one CRM contact and no duplicate conversion',async t=>{
 const sent=[],original=globalThis.fetch, url=process.env.GOOGLE_SHEETS_WEBHOOK_URL,secret=process.env.WEBSITE_WRITE_KEY;
 t.after(()=>{globalThis.fetch=original;for(const [k,v] of Object.entries({GOOGLE_SHEETS_WEBHOOK_URL:url,WEBSITE_WRITE_KEY:secret})){if(v===undefined)delete process.env[k];else process.env[k]=v;}});
 process.env.GOOGLE_SHEETS_WEBHOOK_URL='https://script.google.com/macros/s/LOCAL_STUB/exec';
 process.env.WEBSITE_WRITE_KEY='x'.repeat(40);
 globalThis.fetch=async(url,opts)=>{
  assert.equal(String(url),process.env.GOOGLE_SHEETS_WEBHOOK_URL);
  const {entry}=JSON.parse(opts.body);sent.push(entry);
  return {ok:true,json:async()=>({ok:true,id:entry.id})};
 };
 const num='0500000000';
 for(const q of [dynamic,dynamic.replace(ad,'52566587338888').replace('=ig&','=fb&')]){
  const fields=smileVisit(path,q+'&fbclid=private-click&email=never-copy&extra=ignored');
  const body={...fields,fullName:'Demo User',phone:num,consent:true};
  const res={setHeader(){},status(code){this.code=code;return this},json(x){this.data=x}};
  await intake({method:'POST',headers:{origin:'https://www.amrodent.co.il','content-type':'application/json'},body},res);
  assert.equal(res.code,200);assert.equal(res.data.referenceId,sent.at(-1).id);
 }
 assert.equal(sent.length,2);assert.notEqual(sent[0].id,sent[1].id);
 assert.doesNotMatch(JSON.stringify(sent),/private-click|never-copy|ignored/);
 const feeds=[{range:"'Website Leads'!A1:Z",values:[['id','date','name','phone','campaign'],...sent.map(e=>[e.id,'2027-01-01',e.fullName,e.phone,e.utm.utm_campaign])]}];
 const ctx={phone:x=>x,date:x=>x,headerKey:x=>x,validName:()=>true};
 const leads=[{id:'contact1',phone:num,status:'booked',date:'2026-12-02',campaign:'original'}];
 const history=smileHistory(feeds,leads,ctx), stats=intakeReport(feeds,leads,ctx);
 assert.deepEqual(history.map(r=>[r.leadId,r.ad,r.source]),[['contact1','52566587338888','fb'],['contact1',ad,'ig']]);
 assert.equal(stats.receipts.length,2);assert.equal(stats.rows.length,1);assert.equal(stats.rows[0].booked,0);
 assert.doesNotMatch(JSON.stringify(stats),/Demo User|0500000000|AMD-/);
 assert.equal(leads[0].campaign,'original');
});
