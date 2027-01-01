import {whatsapp,reserveWhatsApp} from '../lib/whatsapp-direct.js';
import {qualityView,qualifyOne} from '../lib/meta-quality.js';
import {sheetPreferences} from '../lib/meta-sheet.js';
import {readMetaForm,mergeMetaForm} from '../lib/meta-form-intake.js';
import {metaAds} from '../lib/meta-ads.js';
import {intakeDay, intakeReport, websiteAttribution} from '../lib/lead-attribution.js';
import {smileHistory} from '../lib/smile-receipts.js';
import receiveWebsiteLead from './appointments.js';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
const ORIGIN='https://www.amrodent.co.il', CALLBACK=ORIGIN+'/api/crm?action=callback';
const OWNER='amrodent2@gmail.com', MAIN='__Host-amrodent_crm', FLOW='__Host-amrodent_flow';
const STATUSES=['new','contacted','booked','arrived','no_show','closed'];
const scope='openid email https://www.googleapis.com/auth/spreadsheets';
const env=()=>({client:process.env.CRM_GOOGLE_CLIENT_ID,secret:process.env.CRM_GOOGLE_CLIENT_SECRET,key:process.env.CRM_SESSION_SECRET,source:process.env.CRM_SOURCE_SHEET,storage:process.env.CRM_STORAGE_SHEET});
const ready=c=>!!(c.client&&c.secret&&c.key&&c.key.length>=43&&c.source&&c.storage&&c.source!==c.storage);
const rnd=()=>crypto.randomBytes(32).toString('base64url');
const key=c=>crypto.createHash('sha256').update(c.key).digest();
function seal(c,value){let iv=crypto.randomBytes(12),enc=crypto.createCipheriv('aes-256-gcm',key(c),iv),data=Buffer.concat([enc.update(JSON.stringify(value)),enc.final()]);return Buffer.concat([iv,enc.getAuthTag(),data]).toString('base64url')}
function open(c,raw){try{let b=Buffer.from(raw||'','base64url'),dec=crypto.createDecipheriv('aes-256-gcm',key(c),b.subarray(0,12));dec.setAuthTag(b.subarray(12,28));let x=JSON.parse(Buffer.concat([dec.update(b.subarray(28)),dec.final()]).toString());return x.exp>Date.now()?x:null}catch{return null}}
const ck=(name,value,age)=>name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age;
const cookie=(req,name)=>(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1);
const s=x=>String(x??'').trim();
function phone(x){let p=s(x).replace(/[^0-9]/g,'');if(p.startsWith('00972'))p='0'+p.slice(5).replace(/^0/,'');else if(p.startsWith('972')&&p.length>=11)p='0'+p.slice(3).replace(/^0/,'');else if(/^(?:[57]\d{8}|[23489]\d{7})$/.test(p))p='0'+p;return /^\d{8,15}$/.test(p)&&!(/^(\d)\1+$/.test(p)||/^(0123456789|1234567890|123456789)$/.test(p))?p:''}
function date(x){let a=s(x),m=a.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/),y,mo,d;if(m){[,y,mo,d]=m}else if(m=a.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/)){[,d,mo,y]=m}else return '';let v=y+'-'+mo.padStart(2,'0')+'-'+d.padStart(2,'0'),t=new Date(v+'T00:00:00Z');return !isNaN(t)&&t.toISOString().slice(0,10)===v?v:''}
function status(x){let v=s(x).toLowerCase();if(STATUSES.includes(v))return v;if(/^(חדש|جديد|created)$/.test(v))return 'new';if(/^(נוצר קשר|לא ענה|נענה|אין מענה|تم التواصل|answered|no answer)$/.test(v))return 'contacted';if(/^(נקבע תור|תור נקבע|נקבע|حجز|appointment)$/.test(v))return 'booked';if(/^(הגיע|حضر)$/.test(v))return 'arrived';if(/^(לא הגיע|لم يحضر)$/.test(v))return 'no_show';if(/^(סגור|נסגר|مغلق)$/.test(v))return 'closed';return ''}
const validName=x=>/\p{L}/u.test(x)&&! /^(test(?: lead)?|dummy|sample|placeholder|בדיקה|טסט|ליד בדיקה|تجربة|اختبار|تست|unknown|null|n\/a)$/i.test(x);
async function google(url,token,opts={}){let r=await fetch(url,{...opts,headers:{Authorization:'Bearer '+token,...(opts.body?{'Content-Type':'application/json'}:{}),...opts.headers},redirect:'error',cache:'no-store'});if(!r.ok){let e=await r.json().catch(()=>({})),reason=e.error?.details?.find(x=>typeof x.reason==='string')?.reason||e.error?.status||'';let allow=['SERVICE_DISABLED','ACCESS_TOKEN_SCOPE_INSUFFICIENT','PERMISSION_DENIED','NOT_FOUND','INVALID_ARGUMENT','UNAUTHENTICATED','RESOURCE_EXHAUSTED','RATE_LIMIT_EXCEEDED','CONSUMER_INVALID'];throw Object.assign(new Error('Google request failed'),{status:r.status,reason:allow.includes(reason)?reason:'GOOGLE_REQUEST_FAILED'})}return r.json()}
const root=id=>'https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(id);
async function tabs(token,id){let x=await google(root(id)+'?fields=sheets(properties(sheetId,title,gridProperties(rowCount,columnCount)) )'.replace(/ /g,''),token);return x.sheets?.map(a=>a.properties)||[]}
async function read(token,id,titles,metadata){
 const meta=await (metadata||tabs(token,id)),ranges=[];
 const colNumber=x=>[...x].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0);
 const colName=n=>{let out='';while(n){n--;out=String.fromCharCode(65+n%26)+out;n=Math.floor(n/26)}return out};
 for(const t of meta){const cols=titles(t.title);if(!cols)continue;const n=t.gridProperties?.rowCount||0,width=Math.min(colNumber(cols),t.gridProperties?.columnCount||colNumber(cols));if(n>20000)throw Error('Sheet too large; configuration needed');if(n>0&&width>0)ranges.push("'"+t.title.replace(/'/g,"''")+"'!A1:"+colName(width)+n)}
 if(!ranges.length)throw Error('Source tab not found');
 const output=[];
 for(let i=0;i<ranges.length;i+=20){const q=new URLSearchParams();ranges.slice(i,i+20).forEach(r=>q.append('ranges',r));q.set('valueRenderOption','FORMATTED_VALUE');const x=await google(root(id)+'/values:batchGet?'+q,token);output.push(...(x.valueRanges||[]))}
 return output;
}
function merge(rows,records,meta=false,overlay=false){for(let v of rows.slice(1)){let p=phone(v[meta?15:3]),name=s(v[meta?14:2]);if(!p||!validName(name))continue;let r={id:s(v[0])||p,name,phone:p,area:s(v[meta?16:4]),source:s(v[meta?11:5]),campaign:s(v[meta?7:6]),date:meta?intakeDay(v[1],date(v[1])):date(v[1]),status:status(v[meta?17:8]),owner:meta?'':s(v[9]),next:meta?'':date(v[10]),appointment:meta?'':date(v[11]),notes:meta?'':s(v[15])};let old=records.get(p);if(!old)records.set(p,r);else for(let k of Object.keys(r))if(r[k]&&(!old[k]||(overlay&&['status','owner','next','appointment','notes'].includes(k))))old[k]=r[k]}}

const headerKey=x=>s(x).toLowerCase().replace(/[_\s-]+/g,' ').replace(/[״"'׳]/g,'').trim();
const archiveAliases={
 name:['full name','fullname','name','first name','שם מלא','שם פרטי','שם','الاسم الكامل','الاسم الأول','الاسم الاول','الاسم','اسم','الاسم الشخصي','שם פרטי ושם משפחה'],
 phone:['phone number','phone','mobile','mobile number','telephone','טלפון','מספר טלפון','טלפון נייד','מספר טלפון נייד','נייד','الهاتف','رقم الهاتف','رقم الجوال','رقم الموبايل','رقم الهاتف المحمول'],
 area:['city','area','region','עיר','אזור','יישוב','المنطقة','المدينة'],
 source:['platform','source','מקור','مصدر'],
 campaign:['campaign name','campaign','שם קמפיין','الحملة','اسم الحملة'],
 date:['created time','created at','date','תאריך','تاريخ'],
 status:['lead status','status','סטטוס','מצב','الحالة'],
 owner:['owner','assigned to','אחראי','مسؤول'],
 next:['next follow up','next contact','next call','موعد الاتصال القادم'],
 appointment:['appointment date','appointment','תאריך תור','מועד תור','موعد'],
 notes:['notes','note','הערות','ملاحظات']
};
function metaColumns(row){
 const h=(row||[]).map(headerKey), col=aliases=>h.findIndex(x=>aliases.includes(x));
 const fields={name:col(archiveAliases.name),phone:col(archiveAliases.phone),last:col(['last name','surname','שם משפחה','اسم العائلة']),id:col(['id','lead id','מזהה ליד','معرف العميل المحتمل']),date:col(['created time','created at','זמן יצירה','תאריך יצירה','وقت الإنشاء','وقت الانشاء']),campaign:col(archiveAliases.campaign),area:col(archiveAliases.area),source:col(archiveAliases.source),status:col(archiveAliases.status)};
 return ['name','phone','id','date'].every(k=>fields[k]>=0)?fields:null;
}
function metaRows(rows,records){
 const f=metaColumns(rows[0]);if(!f)return;
 for(const v of rows.slice(1)){
   const raw=s(v[f.phone]).replace(/^p:\s*/i,'').replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776));
   const name=[s(v[f.name]),s(v[f.last])].filter(Boolean).join(' '),p=phone(raw);
   if(!/^[+\d\s().-]+$/.test(raw)||!p||!validName(name)||name.length>250||/test lead|dummy data|placeholder|sample|בדיק|טסט|اختبار|تجرب|تست|^(?:test|amro\s*dent|name|שם|اسم)(?:\s|$)/i.test(name)||v.some(x=>/<test lead|dummy data/i.test(s(x)))||! /^(?:l:)?\d+$/.test(s(v[f.id])))continue;
   const r={id:s(v[f.id]),name,phone:p,area:s(v[f.area]),source:s(v[f.source])||'Meta',campaign:s(v[f.campaign]),date:intakeDay(v[f.date],date(v[f.date])),status:status(v[f.status]),owner:'',next:'',appointment:'',notes:''};
   const old=records.get(p);if(!old)records.set(p,r);else for(const k of Object.keys(r))if(!old[k]&&r[k])old[k]=r[k];
 }
}
async function readSources(token,id){
 const meta=await tabs(token,id);
 const known=t=>t==='Leads'||t==='CRM Follow-up'?'P':t==='Website Leads'?'Z':/^Archive \d+$/.test(t)?'BJ':null;
 const unknown=meta.filter(t=>!known(t.title));
 const quote=t=>"'"+t.replace(/'/g,"''")+"'";
 const discovered=new Set();
 // Only inspect headers of unrelated tabs; read bodies exclusively for recognizable Meta forms.
 for(let i=0;i<unknown.length;i+=25){
   const group=unknown.slice(i,i+25),q=new URLSearchParams();
   group.forEach(t=>q.append('ranges',quote(t.title)+'!A1:'+String.fromCharCode(64+Math.min(26,t.gridProperties?.columnCount||26))+Math.min(5,t.gridProperties?.rowCount||5)));q.set('valueRenderOption','FORMATTED_VALUE');
   const result=await google(root(id)+'/values:batchGet?'+q,token);
   (result.valueRanges||[]).forEach((v,j)=>{const title=group[j].title;
    const intake=(v.values||[]).some(row=>metaColumns(row)||(/^(AmroDent \||טופס שנוצר)/.test(title)&&['name','phone'].every(k=>row.some(col=>archiveAliases[k].includes(headerKey(col))))));
    if(intake)discovered.add(title)});
 }
 const result=await read(token,id,t=>known(t)||(discovered.has(t)?'Z':null),meta);
 return result.map(tab=>{
   const title=tab.range.slice(0,tab.range.lastIndexOf('!')).replace(/^'|'$/g,'').replace(/''/g,"'");
   if(!discovered.has(title))return tab;
   tab.sheetId=meta.find(t=>t.title===title)?.sheetId;
   const offset=(tab.values||[]).slice(0,5).findIndex(row=>metaColumns(row));
   return offset>0?{...tab,headerOffset:offset,values:tab.values.slice(offset)}:tab;
 });
}
function archiveRows(rows,records,title){
 let mappings=[];
 for(let row of rows){
  const h=row.map(headerKey), names=h.map((x,i)=>archiveAliases.name.includes(x)?i:-1).filter(i=>i>=0),phones=h.map((x,i)=>archiveAliases.phone.includes(x)?i:-1).filter(i=>i>=0);
  // Archive tabs contain repeated original headers, sometimes at different offsets.
  if(names.length&&phones.length){
   const found=[];
   for(let ni of names){const pi=phones.filter(i=>Math.abs(i-ni)<=8).sort((a,b)=>Math.abs(a-ni)-Math.abs(b-ni))[0];if(pi===undefined)continue;
    const center=(ni+pi)/2,others=names.filter(i=>i!==ni),lower=others.filter(i=>i<ni).at(-1),upper=others.find(i=>i>ni);
    const left=lower===undefined?0:Math.floor((lower+ni)/2)+1,right=upper===undefined?h.length:Math.floor((upper+ni)/2)+1;
    let fields={name:ni,phone:pi};for(const [key,aliases] of Object.entries(archiveAliases)){if(key==='name'||key==='phone')continue;let candidates=h.map((x,i)=>aliases.includes(x)&&i>=left&&i<right?i:-1).filter(i=>i>=0);fields[key]=candidates.sort((a,b)=>Math.abs(a-center)-Math.abs(b-center))[0]??-1;}
    found.push(fields);
   }
   if(found.length){mappings=found;continue}
  }
  for(let f of mappings){
   const raw=s(row[f.phone]).replace(/^p:\s*/i,'');if(!/^[+\d\s().-]+$/.test(raw))continue;
   const p=phone(raw),name=s(row[f.name]);if(!p||!validName(name)||/test lead|dummy data|placeholder|sample|בדיקה|اختبار/i.test(name)||name.length>250||/^\s*(?:name|שם|اسم)\s*$/i.test(name))continue;
   const r={id:p,name,phone:p,area:s(row[f.area]),source:s(row[f.source]),campaign:s(row[f.campaign]),date:title.startsWith('AmroDent |')?intakeDay(row[f.date],date(row[f.date])):date(row[f.date]),status:status(row[f.status]),owner:s(row[f.owner]),next:date(row[f.next]),appointment:date(row[f.appointment]),notes:s(row[f.notes]).slice(0,10000)};
   if(!r.source&&title==='Website Leads')r.source='Website';
   const old=records.get(p);if(!old)records.set(p,r);else for(const k of Object.keys(r))if(!old[k]&&r[k])old[k]=r[k];
  }
 }
}

async function list(c,token,feeds,storageTabs){let [main,local]=await Promise.all([readSources(token,c.source),read(token,c.storage,t=>t==='CRM Follow-up'?'P':t==='Updates'?'I':t==='Meta Inbox'?'I':null,storageTabs)]);if(feeds)feeds.main=main;let map=new Map();for(let t of ['Leads','CRM Follow-up','Website Leads']){let r=main.find(a=>a.range.startsWith("'"+t+"'!")||a.range.startsWith(t+'!'));if(!r)continue;if(t==='Website Leads'){
 const rows=r.values||[],h=(rows[0]||[]).map(headerKey);
 if(['id','date','name','phone','area','source','campaign','status','owner','next','appointment','notes'].every((k,i)=>h[i]===k)){
  for(const row of rows.slice(1)){
   const [id,created,name,raw,area,source,campaign,st,owner,next,appointment,notes]=row;
   const p=phone(raw);
   if(!p||!validName(s(name))||/test lead|dummy data|placeholder|sample|בדיקה|اختبار/i.test(s(name)))continue;
   const incoming={id:s(id)||p,name:s(name),phone:p,area:s(area),source:'Website',campaign:websiteAttribution(campaign)?.campaign||s(campaign),date:date(created),status:status(st)||'new',owner:s(owner),next:date(next),appointment:date(appointment),notes:s(notes).slice(0,4000),websiteRef:s(id),websiteSource:s(source)};
   const old=map.get(p);
   if(!old)map.set(p,incoming);
   else for(const k of ['area','source','campaign','date','websiteRef','websiteSource'])if(!old[k]&&incoming[k])old[k]=incoming[k];
  }
 }else archiveRows(rows,map,t);
 continue
}merge(r.values||[],map,t.startsWith('AmroDent |'))}
for(let r of main){const title=r.range.split('!')[0].replace(/^'|'$/g,'').replace(/''/g,"'");if(/^Archive \d+$/.test(title))archiveRows(r.values||[],map,title);else if(!['Leads','CRM Follow-up','Website Leads'].includes(title)){if(metaColumns(r.values?.[0]))metaRows(r.values||[],map);else if(title.startsWith('AmroDent |')||title.startsWith('טופס שנוצר'))archiveRows(r.values||[],map,title);}}
const inbox=local.find(a=>a.range.includes('Meta Inbox'));
for(const v of inbox?.values||[]){
 const [id,created,name,raw,area,account,campaign,page,form]=v,p=phone(raw);
 if(!/^meta-\d+$/.test(id)||!p||!validName(s(name))||map.has(p))continue;
 map.set(p,{id,name:s(name),phone:p,area:s(area),source:'Meta',campaign:s(campaign)||s(account),date:date(created),status:'new',notes:'',owner:'',appointment:'',next:'',metaPage:s(page),metaForm:s(form),metaAccount:s(account)});
}
let copy=local.find(a=>a.range.includes('CRM Follow-up'));if(copy)merge(copy.values||[],map,false,true);
let updates=local.find(a=>a.range.includes('Updates'));if(!updates)throw Error('Storage not available');for(let v of (updates.values||[]).slice(1)){let p=phone(v[1]);if(!p)continue;let old=map.get(p);if(!old&&validName(s(v[7]))){old={id:p,name:s(v[7]),phone:p,area:s(v[8]),source:'Manual',campaign:'',date:date(v[0])};map.set(p,old)}if(!old)continue;Object.assign(old,{status:status(v[2])||'new',notes:s(v[3]),next:date(v[4]),appointment:date(v[5]),owner:s(v[6]),lastFollowUp:s(v[0])})}
return [...map.values()].map(r=>({...r,status:r.status||'new'})).sort((a,b)=>(b.date||'').localeCompare(a.date||''))}

const FULL_TAB='FullCRM State', fullRoot=()=>({leads:[],he:false,sheet:'https://docs.google.com/spreadsheets/d/1eqfBeA48XwjcfvPp7dK-L-vDqrnL0ppCjH54anrjcE0/edit'});
function composeFull(snapshot,records){
  const state=snapshot&&Array.isArray(snapshot.leads)?{...snapshot,leads:[...snapshot.leads]}:fullRoot();
  const byPhone=new Map();
  for(const raw of state.leads){let p=phone(raw.phone);if(!p||!validName(s(raw.name)))continue;const x={...raw,phone:p,status:status(raw.status)||'new'};if(!byPhone.has(p))byPhone.set(p,x)}
  for(const r of records){const p=phone(r.phone);if(!p)continue;let x=byPhone.get(p);
    if(!x){x={...r,id:p,history:[],last:r.lastFollowUp?s(r.lastFollowUp).slice(0,16):'',everContacted:['contacted','booked','arrived','no_show'].includes(r.status),everBooked:['booked','arrived','no_show'].includes(r.status),everArrived:r.status==='arrived'};byPhone.set(p,x)}
    else {for(let k of ['name','area','source','campaign','date','owner','notes','next','appointment','websiteRef','websiteSource'])if(!x[k]&&r[k])x[k]=r[k];if(!x.last&&r.lastFollowUp)x.last=s(r.lastFollowUp).slice(0,16)}
  }
  state.leads=[...byPhone.values()].sort((a,b)=>s(b.date).localeCompare(s(a.date)));return state
}
async function fullHistory(c,token,storageTabs){const t=(await (storageTabs||tabs(token,c.storage))).find(x=>x.title===FULL_TAB);if(!t)return {revision:'0',state:null,exists:false};const rows=t.gridProperties?.rowCount||500;if(rows>20000)throw Error('State storage capacity reached');const uri=range=>root(c.storage)+'/values/'+encodeURIComponent("'"+FULL_TAB+"'!"+range)+'?valueRenderOption=UNFORMATTED_VALUE';const index=await google(uri('A1:B'+rows),token);
  let revision='0',row=0;for(const [i,v] of (index.values||[]).entries()){if(v[0]&&String(v[1])===revision&&/^r[a-f0-9]{32}$/.test(v[0])){revision=v[0];row=i+1}}
  if(!row)return {revision,state:null,exists:true};const data=await google(uri('A'+row+':AF'+row),token);const v=data.values?.[0];if(v?.[0]!==revision)throw Error('Concurrent state read');
  try{const state=JSON.parse(zlib.gunzipSync(Buffer.from(v.slice(3).join(''),'base64'),{maxOutputLength:1500000}).toString());if(!Array.isArray(state.leads))throw Error('Invalid state');return {revision,state,exists:true}}catch{throw Error('State storage damaged')}
}
async function ensureFullTab(c,token){if((await tabs(token,c.storage)).some(x=>x.title===FULL_TAB))return;try{await google(root(c.storage)+':batchUpdate',token,{method:'POST',body:JSON.stringify({requests:[{addSheet:{properties:{title:FULL_TAB,gridProperties:{rowCount:500,columnCount:32}}}}]})})}catch(e){if(!(await tabs(token,c.storage)).some(x=>x.title===FULL_TAB))throw e}}
function fullValid(b){
  const x=b?.state;if(typeof b?.revision!=='string'||!x||!Array.isArray(x.leads)||x.leads.length>12000)return false;
  if(JSON.stringify(x).length>1200000)return false;
  let phones=new Set();for(const l of x.leads){const p=phone(l?.phone);if(!l||typeof l.id!=='string'||l.id.length>200||!p||!validName(s(l.name))||s(l.name).length>250||!status(l.status)||phones.has(p)||s(l.notes).length>10000)return false;phones.add(p)}return true
}
async function fullAudit(c,token){
 const tab=(await tabs(token,c.storage)).find(x=>x.title===FULL_TAB);
 if(!tab)return {total:0,entries:[],ignored:0};
 const rows=tab.gridProperties?.rowCount||500;if(rows>20000)throw Error('State storage capacity reached');
 const result=await google(root(c.storage)+'/values/'+encodeURIComponent("'"+FULL_TAB+"'!A1:C"+rows)+'?valueRenderOption=UNFORMATTED_VALUE',token);
 let revision='0',total=0,ignored=0,entries=[];
 for(const v of result.values||[]){if(!v[0])continue;if(!/^r[a-f0-9]{32}$/.test(v[0])||String(v[1])!==revision){ignored++;continue}revision=v[0];total++;const at=typeof v[2]==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v[2])?v[2]:null;entries.push({revision,at});if(entries.length>100)entries.shift()}
 return {total,entries:entries.reverse(),ignored};
}
async function fullGet(c,token){
 const feeds={},storageTabs=tabs(token,c.storage);
 const [current,records,direct]=await Promise.all([fullHistory(c,token,storageTabs),list(c,token,feeds,storageTabs),readMetaForm()]);
 mergeMetaForm(direct,records,feeds.main,{phone,date,validName});
 const state=composeFull(current.state,records);
 let tracking=null;
 try{tracking=intakeReport(feeds.main,state.leads,{phone,date,headerKey,validName})}
 catch{ /* Reporting must never prevent access to follow-ups. */ }
 let sheetForm=null;
 try{sheetForm=sheetPreferences(feeds.main,state.leads,{phone,validName})}catch{ /* optional sheet fields */ }
 let smileReceipts=[];
 try{smileReceipts=smileHistory(feeds.main,state.leads,{phone,date,headerKey,validName})}
 catch{console.warn('Smile history unavailable')}
 let quality={coverage:false,items:[]};
 try{quality=qualityView(feeds.main,state.leads,{phone,validName,key:c.key,source:c.source})}catch{ /* Optional, fail closed. */ }
 if(tracking)tracking.qualityCoverage=quality.coverage;
 return {revision:current.revision,state,tracking,quality,metaFormState:direct.state,metaReads:direct.forms,sheetForm,smileReceipts}
}
async function fullPut(c,token,b){if(!fullValid(b))return {status:400,error:'Invalid CRM state — check names and phone numbers'};const storageTabs=tabs(token,c.storage);
  const [h,records]=await Promise.all([fullHistory(c,token,storageTabs),list(c,token,null,storageTabs)]);
  if(h.revision!==b.revision)return {status:409,error:'Revision conflict'};
  if(!h.exists)await ensureFullTab(c,token);
  const state=composeFull(b.state,records);const encoded=zlib.gzipSync(Buffer.from(JSON.stringify(state))).toString('base64');const chunks=encoded.match(/.{1,40000}/g)||[];if(chunks.length>29)return {status:413,error:'CRM state exceeds storage capacity'};
  const revision='r'+crypto.randomBytes(16).toString('hex');
  await google(root(c.storage)+'/values/'+encodeURIComponent("'"+FULL_TAB+"'!A:AF")+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',token,{method:'POST',body:JSON.stringify({values:[[revision,h.revision,new Date().toISOString(),...chunks]]})});
  const readback=await fullHistory(c,token);if(readback.revision!==revision)return {status:409,error:'Revision conflict'};return {status:200,revision}
}

function json(res,code,obj){res.status(code).json(obj)}
function safeBody(req){if(typeof req.body==='string')return JSON.parse(req.body);return req.body||{}}

const AI_MODEL='openai/gpt-4.1-mini';
const AI_TOPICS=['implants','rehabilitation','consultation','general'];
function aiCredential(req){return process.env.AI_GATEWAY_API_KEY||req.headers['x-vercel-oidc-token']||process.env.VERCEL_OIDC_TOKEN||''}
function aiSanitize(b){
 if(!b||typeof b!=='object'||!['analysis','creative','budget'].includes(b.mode)||!AI_TOPICS.includes(b.topic)||!['he','ar'].includes(b.language))return null;
 const fields=['leads','contacted','booked','arrived','noShow','spend','impressions','clicks','dailyBudget'];
 const metrics={};
 for(const k of fields){const n=b.metrics?.[k];if(n===null||n===undefined){if(['leads','contacted','booked','arrived','noShow'].includes(k))return null;metrics[k]=null;continue}
 if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1000000000||(!['spend','dailyBudget'].includes(k)&&!Number.isInteger(n)))return null;metrics[k]=n}
 if(['contacted','booked','arrived','noShow'].some(k=>metrics[k]>metrics.leads))return null;
 if(metrics.clicks!==null&&metrics.impressions!==null&&metrics.clicks>metrics.impressions)return null;
 const period=['7','30','90','all'].includes(b.period)?b.period:'all';
 return {mode:b.mode,topic:b.topic,language:b.language,period,metrics};
}
function aiOutput(raw){if(typeof raw!=='string'||raw.length>24000)return null;let parsed;try{parsed=JSON.parse(raw.replace(/^\s*```(?:json)?\s*/i,'').replace(/\s*```\s*$/,''))}catch{return null}
 const bounded=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
 const recommendations=Array.isArray(parsed.recommendations)?parsed.recommendations.slice(0,6).map(r=>({title:bounded(r?.title,150),reason:bounded(r?.reason,800),action:bounded(r?.action,800)})).filter(r=>r.title&&r.action):[];
 const ads=Array.isArray(parsed.ads)?parsed.ads.slice(0,4).map(a=>({headline:bounded(a?.headline,150),copy:bounded(a?.copy,1800),format:bounded(a?.format,100),reason:bounded(a?.reason,500)})).filter(a=>a.headline&&a.copy):[];
 const summary=bounded(parsed.summary,2000);return summary?{summary,recommendations,ads}:null
}
async function aiMarketing(req,res){
 const b=aiSanitize(safeBody(req));if(!b)return json(res,400,{error:'Invalid aggregate marketing inputs'});
 const token=aiCredential(req);if(!token)return json(res,503,{error:'AI Gateway is not configured for this deployment.'});
 // Only a fixed enum and numeric aggregate metrics can leave the CRM. No lead records, names, contact details, or free-text fields.
 const sys='You are a dental clinic marketing analyst for AmroDent in Jerusalem. Use aggregate counts only. Return a single JSON object with keys summary (string, Arabic), recommendations (array of title,reason,action strings in Arabic), ads (array of headline,copy,format,reason strings). Ads should be in requested he or ar language, reasons Arabic. Give distinct practical recommendations based on supplied metrics. No invented metrics, no financial promises, no health guarantees, no personal-attribute targeting, no clinical advice. Do not present CRM cohort counts as Meta-attributed results. Missing values are unknown; say so. Budget guidance is hypothetical, never an instruction to publish or increase spend. For creative mode return three distinct ad variants; for analysis or budget mode ads are optional. No external tools. Keep it concise.';
 try{const r=await fetch('https://ai-gateway.vercel.sh/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({model:AI_MODEL,messages:[{role:'system',content:sys},{role:'user',content:JSON.stringify(b)}],temperature:0.4,max_tokens:1800,response_format:{type:'json_object'}}),signal:AbortSignal.timeout(25000),redirect:'error'});
 if(!r.ok)return json(res,502,{error:r.status===402?'AI Gateway credit or budget unavailable.':r.status===401||r.status===403?'AI Gateway authentication or account verification required.':r.status===429?'AI Gateway rate limit. Try again later.':'AI provider unavailable.'});
 const v=await r.json(),report=aiOutput(v.choices?.[0]?.message?.content);if(!report)return json(res,502,{error:'AI response could not be validated.'});
 return json(res,200,{model:AI_MODEL,report,generatedAt:new Date().toISOString()})
 }catch{return json(res,502,{error:'AI provider unavailable or timed out.'})}
}

export default async function handler(req,res){res.setHeader('Cache-Control','no-store, private');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Vary','Cookie');const c=env(),action=String(req.query?.action||'session'),session=ready(c)?open(c,cookie(req,MAIN)):null;
try{
if(req.headers.host!=='www.amrodent.co.il'&&req.headers.host!=='amrodent.co.il'){if(action==='session'&&req.method==='GET')return json(res,200,{configured:false,authenticated:false});return json(res,403,{error:'Preview does not access private records'})}
if(action.startsWith('ads-bridge-')){
 if(!ready(c))return json(res,503,{error:'Owner login unavailable'});
 const {adsBridge}=await import('../lib/ads-bridge.js');
 const bridgeKey={key:crypto.createHmac('sha256',c.key).update('chatgpt/4152/oauth/v1').digest('hex')};
 return await adsBridge(req,res,action.slice(11),session?.email===OWNER,x=>seal(bridgeKey,x),s=>open(bridgeKey,s));
}
// Public write-only intake. All other CRM actions retain their existing authentication.
if(action==='website-lead')return await receiveWebsiteLead(req,res);
if(action==='session'&&req.method==='GET')return json(res,200,{configured:ready(c),authenticated:session?.email===OWNER});
if(!ready(c))return json(res,503,{error:'Google OAuth setup required'});
if(action==='login'&&req.method==='GET'){const state=rnd(),verifier=rnd(),challenge=crypto.createHash('sha256').update(verifier).digest('base64url');res.setHeader('Set-Cookie',ck(FLOW,seal(c,{state,verifier,view:req.query.view==='full'?'full':'basic',exp:Date.now()+600000}),600));let q=new URLSearchParams({client_id:c.client,redirect_uri:CALLBACK,response_type:'code',scope,state,code_challenge:challenge,code_challenge_method:'S256',prompt:'select_account',login_hint:OWNER});return res.redirect(302,'https://accounts.google.com/o/oauth2/v2/auth?'+q)}
if(action==='callback'&&req.method==='GET'){let f=open(c,cookie(req,FLOW));res.setHeader('Set-Cookie',ck(FLOW,'',0));if(!f||req.query.state!==f.state||typeof req.query.code!=='string')return res.redirect(302,ORIGIN+'/crm-v2/?error=login');let tok=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code:req.query.code,client_id:c.client,client_secret:c.secret,redirect_uri:CALLBACK,grant_type:'authorization_code',code_verifier:f.verifier}),redirect:'error'});if(!tok.ok)return res.redirect(302,ORIGIN+'/crm-v2/?error=login');let t=await tok.json();if(!t.access_token||!t.scope?.split(' ').includes('https://www.googleapis.com/auth/spreadsheets'))return res.redirect(302,ORIGIN+'/crm-v2/?error=permission');let u=await google('https://openidconnect.googleapis.com/v1/userinfo',t.access_token);if(u.email?.toLowerCase()!==OWNER||u.email_verified!==true)return res.redirect(302,ORIGIN+'/crm-v2/?error=owner');let sec=Math.min(3300,Math.max(0,Number(t.expires_in)-60));if(!sec)throw Error('Invalid token expiry');res.setHeader('Set-Cookie',[ck(FLOW,'',0),ck(MAIN,seal(c,{email:OWNER,token:t.access_token,exp:Date.now()+sec*1000}),sec)]);return res.redirect(302,ORIGIN+(f.view==='full'?'/crm-full/':'/crm-v2/'))}
if(!session||session.email!==OWNER)return json(res,401,{error:'Unauthorized'});
if(req.method==='POST'&&req.headers.origin!==ORIGIN)return json(res,403,{error:'Forbidden'});
if(action==='logout'&&req.method==='POST'){res.setHeader('Set-Cookie',ck(MAIN,'',0));return json(res,200,{ok:true})}

if(action==='owner-push'&&req.method==='POST'){
 if(!req.headers['content-type']?.startsWith('application/json')||JSON.stringify(req.body||{}).length>6000)return json(res,400,{error:'Invalid request'});
 try{const {managePush}=await import('../lib/owner-push.js');return json(res,200,await managePush(safeBody(req)))}
 catch{return json(res,503,{error:'Push unavailable'})}
}
if(action==='full-ai-status'&&req.method==='GET')return json(res,200,{configured:!!aiCredential(req),model:AI_MODEL});
if(action==='full-ai-marketing'&&req.method==='POST')return await aiMarketing(req,res);
if(action==='full-audit'&&req.method==='GET')return json(res,200,await fullAudit(c,session.token));
if(action==='full-qualify'){
 if(req.method!=='POST'||!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return json(res,405,{error:'OWNER_POST_REQUIRED'});
 const source=root(c.source);
 const result=await qualifyOne(safeBody(req),{
   phone,validName,key:c.key,source:c.source,
   latest:async()=>{
     const feeds={},storageTabs=tabs(session.token,c.storage);
     const [snapshot,records]=await Promise.all([fullHistory(c,session.token,storageTabs),list(c,session.token,feeds,storageTabs)]);
     return {main:feeds.main,leads:composeFull(snapshot.state,records).leads};
   },
   get:path=>google(source+path,session.token),
   replace:body=>google(source+':batchUpdate',session.token,{method:'POST',body:JSON.stringify(body)})
 });
 return json(res,result.status,result.data);
}
if(action==='full-state'&&req.method==='GET')return json(res,200,await fullGet(c,session.token));
if(action==='full-state'&&req.method==='POST'){const r=await fullPut(c,session.token,safeBody(req));return json(res,r.status,r.status===200?{revision:r.revision}:{error:r.error})}
if(action==='full-sheet-config'&&req.method==='GET')return json(res,200,{connected:true,endpoint:''});
if(action==='full-catalog-status'&&req.method==='GET')return json(res,200,{available:true});
if(action.startsWith('full-meta-')){
 const result=await metaAds(action,req);
 return json(res,result.status,result.data);
}
if(action.startsWith('full-whatsapp-')){
 const storage=root(c.storage),token=session.token;
 const post=(path,body)=>google(storage+path,token,{method:'POST',body:JSON.stringify(body)});
 const result=await whatsapp(action,req,{
  key:c.key,
  latest:async()=>{
   const storageTabs=tabs(token,c.storage);
   const [snapshot,records]=await Promise.all([fullHistory(c,token,storageTabs),list(c,token,{},storageTabs)]);
   return {revision:snapshot.revision,leads:composeFull(snapshot.state,records).leads};
  },
  reserve:(dayKey,ticketKey)=>reserveWhatsApp(dayKey,ticketKey,{
   list:()=>tabs(token,c.storage),
   create:title=>post(':batchUpdate',{requests:[{addSheet:{properties:{title,gridProperties:{rowCount:100,columnCount:2}}}}]}),
   append:(title,values)=>post('/values/'+encodeURIComponent("'"+title+"'!A:B")+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',{values}),
   read:(title,n)=>google(storage+'/values/'+encodeURIComponent("'"+title+"'!A1:B"+n)+'?valueRenderOption=FORMULA',token)
  })
 });
 return json(res,result.status,result.data);
}
if(action==='full-market-report'&&req.method==='GET'){let report=null;try{const v=JSON.parse(process.env.CRM_MARKET_SNAPSHOT||'null');if(v&&Array.isArray(v.ads)&&Array.isArray(v.recommendations))report=v}catch{}return json(res,200,{report,snapshot:true})}

if(action==='leads'&&req.method==='GET')return json(res,200,{records:await list(c,session.token)});
if(action==='save'&&req.method==='POST'){let b=safeBody(req),p=phone(b.phone),n=s(b.name).slice(0,120),st=status(b.status);if(!p||!st||(!validName(n)&&b.create===true)||s(b.notes).length>4000||s(b.owner).length>120||s(b.area).length>120||(b.next&&!date(b.next))||(b.appointment&&!date(b.appointment)))return json(res,400,{error:'Invalid fields'});let records=await list(c,session.token),old=records.find(r=>r.phone===p);if(!old&&b.create!==true)return json(res,404,{error:'Lead not found'});if(old&&b.create===true)return json(res,409,{error:'Lead already exists'});if(old&&s(b.version)!==s(old.lastFollowUp))return json(res,409,{error:'Record changed; refresh'});let row=[new Date().toISOString(),p,st,s(b.notes),date(b.next),date(b.appointment),s(b.owner),old?'':n,old?'':s(b.area)];await google(root(c.storage)+'/values/'+encodeURIComponent('Updates!A:I')+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',session.token,{method:'POST',body:JSON.stringify({values:[row]})});return json(res,200,{ok:true})}
return json(res,404,{error:'Not found'});
}catch(e){if(action==='callback')return res.redirect(302,ORIGIN+'/crm-v2/?error=login');return json(res,e.status===401?401:502,{error:'Unable to access private CRM. '+(e.reason?('Google: '+e.reason+' ('+e.status+')'):'Check Google permissions or sign in again.')})}}
