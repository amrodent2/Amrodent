import test from 'node:test';
import assert from 'node:assert/strict';
import {sheetPreferences} from '../lib/meta-sheet.js';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const title='AmroDent | demo (2)',form='9000000000000001';
process.env.CRM_META_SHEET_TITLE=title;
process.env.META_LEAD_FORM_ID=form;
const h='id created_time ad_id ad_name adset_id adset_name campaign_id campaign_name form_id form_name is_organic platform visit_intent callback_time full_name phone_number city lead_status'.split(' ');
const row=['l:901010101010101','2026-12-27T15:50:00+0200','','','','','','','f:'+form,'','false','ig','כן,_אשמח_לתאם_פגישה','בבוקר','Example','p:0500000000','',''];
const tab=rows=>[{range:"'"+title+"'!A1:Z1001",values:[h,...rows]}];
const contacts=[{id:'demo-id',phone:'0500000000',notes:'unchanged'}];
const opts={phone:n=>n.replace(/^p:/,''),validName:n=>!!n};
const read=rows=>sheetPreferences(tab(rows),contacts,opts);
test('form sheet mapped by headings, read-only latest valid answer per contact',()=>{
 const newer=row.with(1,'2026-12-28T17:00:00Z').with(12,'אשמח לשיחה לפני קביעת תור').with(13,'בערב');
 assert.deepEqual(read([newer,row]),{ready:true,answers:[{id:'demo-id',visit:2,callback:3}]});
 assert.deepEqual(read([row]),{ready:true,answers:[{id:'demo-id',visit:1,callback:1}]});
 assert.deepEqual(read([row.with(12,'המיקום לא מתאים לי').with(13,'בצהריים')]).answers,[{id:'demo-id',visit:3,callback:2}]);
 assert.equal(contacts[0].notes,'unchanged');
 assert.deepEqual(read([]),{ready:true,answers:[]});
});
test('ignore tests, unknown records and forms, no free text echoed',()=>{
 assert.deepEqual(read([row.with(8,'f:999999'),row.with(14,'<test lead>'),row.with(15,'0000'),row.with(12,'<script>').with(13,'unrecognized')]).answers,[]);
 assert.equal(sheetPreferences([],contacts,opts).ready,false);
 assert.equal(sheetPreferences([{range:"'"+title+"'!A1",values:[h.slice(0,6)]}],contacts,opts).ready,false);
});
test('preferences appear only in the matching owner view and clear on lock',()=>{
 const raw=readFileSync('public/crm-full/app.js','utf8');
 const ctx={window:{addEventListener(){}},esc:String,tr:a=>a,document:{addEventListener(){}}};
 vm.createContext(ctx);
 vm.runInContext(raw.slice(raw.indexOf('let campaignEdit=null'),raw.indexOf('function campaignBrief(')),ctx);
 ctx.r=read([row]);vm.runInContext('sheetForm=r',ctx);
 assert.match(ctx.formReadStatus(),/Google Sheets/);
 assert.equal(ctx.sheetChoices('other'),'');
 assert.match(ctx.sheetChoices('demo-id'),/صباحًا/);
 ctx.tr=(a,b)=>b;
 assert.match(ctx.sheetChoices('demo-id'),/בבוקר/);
 ctx.resetManagedAds();assert.equal(ctx.sheetChoices('demo-id'),'');
});
