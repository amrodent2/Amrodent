// The existing Meta Sheets connector watches lead_status. Never relay a contact,
// an answer, a clinical status or a free-text field to an advertising endpoint.
import {createHmac} from 'node:crypto';
import {intakeDay} from './lead-attribution.js';
import {intakeRoutes} from './meta-lead-routes.js';

const enabledAfter=Date.parse('2027-01-01T11:20:00Z');
const destinations=[
 {key:'implants',sheetId:61449394,title:'AmroDent | תיאום ביקור בירושלים | 5179 | 2027 (3)'},
 {key:'aligners',sheetId:1863779509,title:'AmroDent | 02 | תיאום ביקור בירושלים | 2027'}
];
const trim=x=>String(x??'').trim();
function headers(row){
 return row?.[0]==='id' && row[1]==='created_time' && row[2]==='ad_id' &&
  row[6]==='campaign_id' && row[8]==='form_id' && row[10]==='is_organic' &&
  ['full_name','שם_מלא'].includes(row[14]) && ['phone_number','מספר_טלפון'].includes(row[15]) &&
  row.indexOf('lead_status')===17 && row.lastIndexOf('lead_status')===17;
}
function matches(tab,d){
 return !tab.headerOffset && tab.sheetId===d.sheetId && tab.range.startsWith("'"+d.title+"'!A1:") && headers(tab.values?.[0]);
}
const isTest=/<test lead|dummy data|placeholder|^test(?:\s|$)|^sample\b|בדיקה|טסט|اختبار|تجربة|تست/i;
function candidate(row,d,ctx){
 const [id,time,ad]=row.map(trim);
 if(!/^(?:l:)?[1-9]\d{10,21}$/.test(id)||!/^(?:ag:|ad:)?[1-9]\d{10,21}$/.test(ad)||
    trim(row[6]).replace(/^(?:c|campaign):/,'')!==d.campaign||
    trim(row[8]).replace(/^f:/,'')!==d.form||!/^(false|0)$/i.test(trim(row[10]))||
    !/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:?\d\d)$/.test(time)||
    !(Date.parse(time)>=enabledAfter && Date.parse(time)<=Date.now()+60000))return null;
 const name=trim(row[14]), raw=trim(row[15]).replace(/^p:\s*/i,'');
 const p=ctx.phone(raw);
 if(!p||!ctx.validName(name)||!/^[+\d ().-]{8,30}$/.test(raw)||
    isTest.test(name)||row.some(x=>/<test lead|dummy data/i.test(trim(x)))||!['CREATED','QUALIFIED'].includes(row[17]))return null;
 return {id:id.replace(/^l:/,''),p,day:intakeDay(time,time.slice(0,10)),name,time,ad,qualified:row[17]==='QUALIFIED'};
}
function collect(main,ctx){
 const routes=intakeRoutes(process.env);
 const byPhone=new Map(),byReceipt=new Map();
 let coverage=true;
 for(const dest of destinations){
  const route=routes.find(x=>x.key===dest.key);
  const tabs=main.filter(tab=>matches(tab,dest));
  if(!route||tabs.length!==1){coverage=false;continue}
  const d={...route,...dest},rows=tabs[0].values;
  for(let i=1;i<rows.length;i++){
   const x=candidate(rows[i],d,ctx);
   if(!x)continue;
   const ref=createHmac('sha256',ctx.key).update(JSON.stringify([
    'owner-quality-v1',ctx.source,d.sheetId,d.form,d.campaign,x.id,x.p,x.time,x.ad,x.name
   ])).digest('base64url');
   byPhone.set(x.p,byPhone.has(x.p)?null:{...x,ref,d,index:i});
   byReceipt.set(x.id,(byReceipt.get(x.id)||0)+1);
  }
 }
 return {coverage,eligible:coverage?[...byPhone.values()].filter(r=>r&&byReceipt.get(r.id)===1):[]};
}
export function qualityView(main,leads,ctx){
 const {coverage,eligible}=collect(main,ctx);
 const contacts=new Map(),ids=new Set(),conflicts=new Set();
 for(const lead of leads){
  const p=ctx.phone(lead.phone);
  if(ids.has(lead.id))conflicts.add(lead.id);
  ids.add(lead.id);
  if(p)contacts.set(p,contacts.has(p)?null:lead);
 }
 const items=[];
 for(const row of eligible){
  const x=contacts.get(row.p);
  if(!x||!x.id||conflicts.has(x.id)||x.doNotContact||x.websiteRef||
     trim(x.name)!==row.name||trim(x.date).slice(0,10)!==row.day)continue;
  items.push({id:x.id,ref:row.ref,qualified:row.qualified});
 }
 return {coverage,items};
}

// Owner-only, idempotent, one specific receipt and one fixed status.
// Resolve the contact again from current data. No client-supplied row or column.
export async function qualifyOne(body,ctx){
 const refuse=(status,error)=>({status,data:{error}});
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==2||
    !Object.hasOwn(body,'confirm')||!Object.hasOwn(body,'ref')||
    body.confirm!==true||typeof body.ref!=='string'||!/^[\w-]{43}$/.test(body.ref))
   return refuse(400,'CONFIRM_ONE_RECEIPT');
 const {main,leads}=await ctx.latest();
 const match=qualityView(main,leads,ctx).items.find(x=>x.ref===body.ref);
 if(!match)return refuse(409,'RELOAD_RECEIPT');
 if(match.qualified)return {status:200,data:{ok:true,changed:false}};
 const row=collect(main,ctx).eligible.find(r=>r.ref===body.ref);
 if(!row)return refuse(409,'RELOAD_RECEIPT');
 const {d,index}=row;
 const grid={sheetId:d.sheetId,startRowIndex:index,endRowIndex:index+1,startColumnIndex:17,endColumnIndex:18};
 const check=async expected=>{
  const q=new URLSearchParams({valueRenderOption:'FORMULA'});
  for(const a of ['A1:Z1','A'+(index+1)+':R'+(index+1)])q.append('ranges',"'"+d.title+"'!"+a);
  const fresh=await ctx.get('/values:batchGet?'+q);
  const [head,current]=fresh.valueRanges||[];
  if(!headers(head?.values?.[0])||!current?.values?.[0])return false;
  const one=current.values[0];
  const verify=candidate(one,d,ctx);
  return one[17]===expected && !!verify && ['id','p','name','time','ad'].every(k=>verify[k]===row[k]);
 };
 if(!await check('CREATED'))return refuse(409,'RELOAD_RECEIPT');
 const result=await ctx.replace({requests:[{findReplace:{
   find:'CREATED',replacement:'QUALIFIED',range:grid,matchCase:true,matchEntireCell:true,
   searchByRegex:false,includeFormulas:false
 }}]});
 if(result?.replies?.[0]?.findReplace?.occurrencesChanged!==1||!await check('QUALIFIED'))
  return refuse(409,'CHECK_RECEIPT');
 return {status:200,data:{ok:true,changed:true}};
}
