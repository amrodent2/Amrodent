// Vercel Functions use encrypted, revision-checked snapshots in a separate private
// Google spreadsheet. No disk persistence, no client access to the storage bridge.
import {createHmac, createCipheriv, createDecipheriv, randomBytes, timingSafeEqual} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createCRM, initializeDatabase} from './router.mjs';

const TABLES={
 crm_state:['user_id','revision','payload','updated_at'],
 sheet_connection:['user_id','endpoint','secret','updated_at'],
 incoming_leads:['lead_key','payload','imported_at'],
 meta_campaign_jobs:['user_id','draft_id','state','meta_id','created_at','updated_at'],
 crm_sessions:['token_hash','expiry'],
 crm_login_limits:['key','failures','expiry'],
};
const BUCKET_KEYS=new Set(['market/latest.json','clinic/AmroDent.pdf']);
const MAX_CIPHER=3500000;
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Type':'application/json; charset=utf-8'};
const fail=(error,status)=>new Response(JSON.stringify({error}),{status,headers});
const mac=(s,key)=>createHmac('sha256',key).update(s).digest('hex');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&/^[0-9a-f]{64}$/.test(a)&&/^[0-9a-f]{64}$/.test(b)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
function validateConfig(c){
 if(c.CRM_ENABLED!=='true'||!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(c.CRM_SHEETS_STATE_URL||'')||!/^[a-f0-9]{64}$/.test(c.CRM_SHEETS_STATE_SECRET||'')||!/^[a-f0-9]{64}$/.test(c.CRM_SHEETS_STATE_ENCRYPTION_KEY||''))throw Error('Not configured');
 const url=new URL(c.CRM_ORIGIN||'');
 if(url.protocol!=='https:'||url.origin!==c.CRM_ORIGIN||!/^[a-zA-Z0-9.-]+$/.test(url.hostname)||!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(c.CRM_PASSWORD_HASH||''))throw Error('Not configured');
}
function encrypt(data,key,revision){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',Buffer.from(key,'hex'),iv);
 cipher.setAAD(Buffer.from('amrodent-state-v1:'+revision));
 const encrypted=Buffer.concat([cipher.update(JSON.stringify(data),'utf8'),cipher.final()]);
 const result=Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64');
 if(result.length>MAX_CIPHER)throw Error('Storage capacity exceeded');
 return result;
}
function decrypt(payload,key,revision){
 if(!payload&&revision===0)return {tables:{},objects:{}};
 if(!payload||payload.length>MAX_CIPHER)throw Error('Invalid storage payload');
 const b=Buffer.from(payload,'base64');if(b.length<28)throw Error('Invalid ciphertext');
 const decipher=createDecipheriv('aes-256-gcm',Buffer.from(key,'hex'),b.subarray(0,12));
 decipher.setAAD(Buffer.from('amrodent-state-v1:'+revision));decipher.setAuthTag(b.subarray(12,28));
 return JSON.parse(Buffer.concat([decipher.update(b.subarray(28)),decipher.final()]).toString('utf8'));
}
export function makeSheetsBridge(c,transport=fetch){
 validateConfig(c);
 return async(op,revision=0,payload='')=>{
  const ts=Date.now(),nonce=randomBytes(16).toString('hex');
  const sig=mac([op,revision,ts,nonce,payload].join('\n'),c.CRM_SHEETS_STATE_SECRET);
  const r=await transport(c.CRM_SHEETS_STATE_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,revision,ts,nonce,payload,sig}),redirect:'follow',signal:AbortSignal.timeout(25000),cache:'no-store'});
  if(!r.ok)throw Error('Storage bridge unreachable');
  const raw=await r.text();if(raw.length>MAX_CIPHER+2000)throw Error('Storage response too large');
  const result=JSON.parse(raw);if(!['ok','conflict','error'].includes(result.status)||result.nonce!==nonce||!Number.isSafeInteger(result.revision)||result.revision<0||typeof result.payload!=='string'||result.payload.length>MAX_CIPHER||!equal(result.sig,mac([result.status,result.revision,nonce,result.payload].join('\n'),c.CRM_SHEETS_STATE_SECRET)))throw Error('Invalid bridge response');
  return result;
 };
}
function restore(sqlite,data){
 if(!data||typeof data!=='object'||!data.tables||!data.objects)throw Error('Invalid snapshot');
 for(const [table,columns] of Object.entries(TABLES)){
  const rows=data.tables[table]??[];if(!Array.isArray(rows)||rows.length>15000)throw Error('Invalid table');
  const stmt=sqlite.prepare('INSERT INTO '+table+' ('+columns.join(',')+') VALUES ('+columns.map(()=>'?').join(',')+')');
  for(const row of rows){if(!row||typeof row!=='object')throw Error('Invalid row');stmt.run(...columns.map(c=>row[c]??null))}
 }
 const objects={};
 for(const [k,v] of Object.entries(data.objects)){if(!BUCKET_KEYS.has(k)||typeof v!=='string')throw Error('Invalid object');objects[k]=v}
 return objects;
}
function makeBucket(objects){
 return {async get(k){if(!BUCKET_KEYS.has(k))throw Error('Invalid object');if(!Object.hasOwn(objects,k))return null;const b=Buffer.from(objects[k],'base64');return {body:new Uint8Array(b),json:async()=>JSON.parse(b.toString('utf8')),size:b.length}},
 async head(k){if(!BUCKET_KEYS.has(k)||!Object.hasOwn(objects,k))return null;return {size:Buffer.from(objects[k],'base64').length}},
 async put(k,value){if(!BUCKET_KEYS.has(k))throw Error('Invalid object');const b=typeof value==='string'?Buffer.from(value):Buffer.from(value);if(b.length>1500000)throw Error('Object too large');objects[k]=b.toString('base64');}};
}
function capture(sqlite,objects){
 return {tables:Object.fromEntries(Object.keys(TABLES).map(t=>[t,sqlite.prepare('SELECT * FROM '+t).all()])),objects};
}
export function createSheetsCRM(config=process.env,bridge){
 return {async fetch(request,clientKey){
  let sqlite,crm;
  try{
   validateConfig(config);
   const u=new URL(request.url);
   if(u.origin!==config.CRM_ORIGIN||!/^\/crm(?:\/|$)/.test(u.pathname))return fail('Not found',404);
   if(!['GET','POST'].includes(request.method))return fail('Method not allowed',405);
   if(request.method==='POST'&&request.headers.get('origin')!==config.CRM_ORIGIN)return fail('Forbidden origin',403);
   const remote=bridge??makeSheetsBridge(config);
   const read=await remote('read');
   if(read.status!=='ok')return fail('Storage unavailable',503);
   const data=decrypt(read.payload,config.CRM_SHEETS_STATE_ENCRYPTION_KEY,read.revision);
   sqlite=new DatabaseSync(':memory:');initializeDatabase(sqlite);
   const objects=restore(sqlite,data),before=JSON.stringify(capture(sqlite,objects));
   crm=createCRM(config,{sqlite,bucket:makeBucket(objects)});
   const out=await crm.fetch(request,clientKey);
   const after=capture(sqlite,objects);
   if(JSON.stringify(after)!==before){
    // Only release session cookies and success responses once the durable CAS commit succeeds.
    const payload=encrypt(after,config.CRM_SHEETS_STATE_ENCRYPTION_KEY,read.revision+1);
    const saved=await remote('write',read.revision,payload);
    if(saved.status==='conflict')return fail('Concurrent update; retry safely',409);
    if(saved.status!=='ok'||saved.revision!==read.revision+1)return fail('Storage unavailable; retry safely',503);
   }
   return out;
  }catch{return fail('CRM unavailable; storage or configuration not verified',503)}
  finally{crm?.close();sqlite?.close()}
 }};
}
