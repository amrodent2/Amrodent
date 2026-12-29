import test from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {intakeReport,bridgeCampaign} from '../lib/lead-attribution.js';
const form='980000000000001', campaign='980000000000002', adset='980000000000003', ad='980000000000004';
process.env.META_LEAD_FORM_ID=form;
const opts={phone:String,date:x=>x.slice(0,10),headerKey:x=>x.replaceAll('_',' '),validName:Boolean};
const head='id created_time ad_id adset_id campaign_id form_id is_organic platform callback_time full_name phone_number'.split(' ');
const probe=['l:980000000000005','2025-12-28T21:00:18-05:00','','','','f:'+form,'true','','<test lead: dummy data for callback_time>','<test lead: dummy data for full_name>','offline'];
const tab=(...rows)=>({range:"'AmroDent | synthetic'!A1:R20",values:[head,...rows]});
const render=(r,he=false)=>{
 const code=readFileSync('public/crm-full/app.js','utf8');
 const ctx={tr:(a,b)=>he?b:a,esc:String,intakeCampaign:'',report:r};
 return vm.runInNewContext(code.slice(code.indexOf('function intakeProof('),code.indexOf('function reportPanel()'))+';intakeProof(report)+receiptPanel(report,report.receipts,"","2025-12-29");',ctx);
};
test('Meta test reaches owner diagnostics only, deduplicated, localized, no payload',()=>{
 const r=intakeReport([tab(probe,probe,probe.with(1,'2024-10-01T11:10:00Z'))],[{phone:'offline'}],opts);
 assert.equal(r.lastFormTest,'2025-12-29T02:00:18.000Z');
 assert.equal(r.rows.length+r.receipts.length,0);
 assert.doesNotMatch(JSON.stringify(r),/offline|dummy|980000/);
 assert.match(render(r),/29.12.2025.*04:00:18/);
 assert.match(render(r,true),/בדיקת הטופס/);
});
test('reject mismatched form, malformed probe, missing timezone or forged future timestamp',()=>{
 for(const row of [probe.with(5,'f:'+ad),probe.with(8,'custom'),probe.with(0,''),probe.with(1,'2026-01-01'),probe.with(1,'2099-01-01T00:00:00Z')]){
  const r=intakeReport([tab(row)],[],opts);
  assert.equal(r.lastFormTest,null);assert.doesNotMatch(render(r),/data-intake-test/);
 }
});
test('attribution includes known networks, duplicate receipts count once across mirrors',()=>{
 const formRow=['l:980000000000009',probe[1],'ad:'+ad,'adset:'+adset,'c:'+campaign,'f:'+form,'false','ig','','Offline','local'];
 const utm=bridgeCampaign({utm_campaign:campaign,utm_content:ad,utm_term:adset,utm_medium:'paid_social',utm_source:'fb'});
 const web={range:"'Website Leads'!A1:E2",values:[['id','date','name','phone','campaign'],['AMD-ABCDEF123','2025-12-29','Offline','local2',utm]]};
 const r=intakeReport([tab(formRow),tab(formRow),web],[{phone:'local',date:'2025-12-29'},{phone:'local2',date:'2025-12-29'}],opts);
 assert.deepEqual(r.receipts.map(x=>x.network),['ig','fb']);
 assert(r.receipts.every(x=>x.ad===ad&&x.adset===adset&&x.campaign===campaign&&x.total===1));
 assert.match(render(r),/Facebook · 1.*Instagram · 1/);
 assert.equal(r.lastFormTest,null);
});
