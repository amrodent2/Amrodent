import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readMetaForm,mergeMetaForm} from '../lib/meta-form-intake.js';
import {intakeReport} from '../lib/lead-attribution.js';
const page='99110022003344',form='99220033004455',camp='99330044005566';
Object.assign(process.env,{META_LEAD_PAGE_ID:page,META_LEAD_FORM_ID:form,META_LEAD_CAMPAIGN_ID:camp,META_MANAGED_CAMPAIGN_IDS:camp});
const row={id:'99001111002222',form_id:form,ad_id:'99001111223344',adset_id:'99002222334455',campaign_id:camp,created_time:'2026-12-18T13:00:00+0000',is_organic:false,field_data:[{name:'full_name',values:['Example Only']},{name:'phone_number',values:['0500000000']},{name:'notes',values:['ignored private field']}]};
let calls=[],queue=[];
global.fetch=async(url,o)=>{
 calls.push(url.href);assert.equal(url.origin,'https://graph.facebook.com');
 assert(!url.searchParams.has('access_token'));assert.equal(o.redirect,'error');
 assert.equal(o.headers.Authorization,'Bearer fake');assert(!o.method);
 const result=queue.shift();if(!result)throw Error('No fixture');
 return {ok:true,json:async()=>result};
};
const helpers={phone:x=>x,validName:n=>!!n,date:x=>x.slice(0,10),headerKey:x=>x};
test('Unconfigured and wrong-page requests cannot read a form',async()=>{
 delete process.env.META_LEADS_PAGE_TOKEN;
 assert.equal((await readMetaForm()).state,'not_configured');
 assert.equal(calls.length,0);
 process.env.META_LEADS_PAGE_TOKEN='fake';
 queue=[{id:'99000000000000'}];
 assert.equal((await readMetaForm()).state,'unavailable');
 assert.equal(calls.length,1);
});
test('Only the allowed campaign and form pass, ignoring other fields and duplicate pages',async()=>{
 calls=[];queue=[{id:page},{data:[{...row,form_id:'99119922229999'},{...row,campaign_id:'99229911001100'},{...row,is_organic:true},row],paging:{next:'https://example.invalid/',cursors:{after:'n'}}},{data:[row]}];
 const r=await readMetaForm();
 assert.equal(r.state,'connected');assert.equal(r.rows.length,1);assert.equal(calls.length,3);
 assert(!JSON.stringify(r).includes('ignored private field'));
 assert(calls[2].includes(form+'/leads?'));assert(!calls[2].includes('invalid'));
 const existing={name:'Existing',phone:'0500000000',status:'booked',date:'2026-12-18'};
 const records=[existing],tabs=[];
 mergeMetaForm(r,records,tabs,helpers);
 assert.equal(records.length,1);assert.equal(records[0].status,'booked');
 const mirror=structuredClone(tabs[0]);mirror.values[1][0]='l:'+row.id;
 const report=intakeReport([mirror,...tabs],records,helpers);
 assert.equal(report.receipts.length,1);assert.equal(report.receipts[0].total,1);
 assert.equal(report.rows[0].booked,1);assert(!JSON.stringify(report).includes('0500000000'));
 const incoming=[];mergeMetaForm(r,incoming,[],helpers);
 assert.equal(incoming[0].source,'Meta');assert.equal(incoming[0].status,'new');
});
test('Temporary API errors do not alter existing CRM records',async()=>{
 calls=[];queue=[{id:page}];const records=[{phone:'0500000000',status:'booked'}];
 const r=await readMetaForm();assert.equal(r.state,'unavailable');
 mergeMetaForm(r,records,[],helpers);assert.equal(records.length,1);
 assert.equal(records[0].status,'booked');
});
