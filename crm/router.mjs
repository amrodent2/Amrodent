// Server-only adapter for AmroDent CRM. All assets and APIs sit behind an independent session.
import {createHash, randomBytes, scryptSync, timingSafeEqual} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {handler} from './worker.mjs';

const ASSET_DIR=fileURLToPath(new URL('./assets/',import.meta.url));
const ASSETS=Object.fromEntries([['index.html','text/html; charset=utf-8'],['style.css','text/css; charset=utf-8'],['app.js','application/javascript; charset=utf-8'],['auth-ui.js','application/javascript; charset=utf-8'],['login.html','text/html; charset=utf-8'],['login.css','text/css; charset=utf-8'],['login.js','application/javascript; charset=utf-8']].map(([file,type])=>['/'+file,[type,fs.readFileSync(path.join(ASSET_DIR,file),'utf8')]]));
const worker=handler(ASSETS);
const COOKIE='__Secure-amrodent-crm';
const HOUR=3600000;
const SESSION_MS=8*HOUR;
const SECURITY_HEADERS={
 'Cache-Control':'private, no-store, max-age=0',
 'Pragma':'no-cache',
 'X-Robots-Tag':'noindex, nofollow, noarchive',
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'X-Frame-Options':'DENY',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'",
};
const hash=v=>createHash('sha256').update(v).digest('hex');
const response=(body,status=200,headers={})=>new Response(body,{status,headers:{...SECURITY_HEADERS,...headers}});
const json=(body,status=200,headers={})=>response(JSON.stringify(body),status,{'Content-Type':'application/json; charset=utf-8',...headers});
const sendAsset=(name)=>ASSETS[name]?response(ASSETS[name][1],200,{'Content-Type':ASSETS[name][0]}):json({error:'Not found'},404);
const redirect=(to,headers={})=>response(null,303,{Location:to,...headers});
const sessionCookie=(token,age)=>COOKIE+'='+token+'; Path=/crm; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
const disabled=()=>json({error:'CRM is not configured on this server'},503);
function sqliteAdapter(sqlite){
 return {prepare(sql){const stmt=sqlite.prepare(sql);let values=[];const api={
 bind(...v){values=v;return api},
 async first(){return stmt.get(...values)??null},
 async all(){return {results:stmt.all(...values)}},
 runSync(){return {meta:{changes:Number(stmt.run(...values).changes)}}},
 async run(){return api.runSync()}
 };return api;},
 async batch(stmts){sqlite.exec('BEGIN IMMEDIATE');try{const out=[];for(const stmt of stmts)out.push(stmt.runSync());sqlite.exec('COMMIT');return out}catch(e){sqlite.exec('ROLLBACK');throw e}}
 };
}
function fileBucket(root){
 const allowed={'market/latest.json':'market-latest.json','clinic/AmroDent.pdf':'clinic-AmroDent.pdf'};
 const target=key=>{if(!Object.hasOwn(allowed,key))throw Error('Unsupported object');return path.join(root,allowed[key])};
 return {
 async get(key){const p=target(key);if(!fs.existsSync(p))return null;const b=fs.readFileSync(p);return {body:new Uint8Array(b),json:async()=>JSON.parse(b.toString('utf8')),size:b.length}},
 async head(key){const p=target(key);return fs.existsSync(p)?{size:fs.statSync(p).size}:null},
 async put(key,value){const p=target(key),tmp=p+'.'+randomBytes(10).toString('hex');const bytes=typeof value==='string'?value:Buffer.from(value);try{fs.writeFileSync(tmp,bytes,{mode:0o600,flag:'wx'});fs.renameSync(tmp,p)}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}}
 };
}
export function initializeDatabase(sqlite){
  sqlite.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
   CREATE TABLE IF NOT EXISTS crm_state (user_id TEXT PRIMARY KEY NOT NULL, revision INTEGER NOT NULL, payload TEXT NOT NULL, updated_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS sheet_connection (user_id TEXT PRIMARY KEY NOT NULL, endpoint TEXT NOT NULL, secret TEXT NOT NULL, updated_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS incoming_leads (lead_key TEXT PRIMARY KEY NOT NULL, payload TEXT NOT NULL, imported_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS meta_campaign_jobs (user_id TEXT NOT NULL,draft_id TEXT NOT NULL,state TEXT NOT NULL,meta_id TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,PRIMARY KEY(user_id,draft_id));
   CREATE TABLE IF NOT EXISTS crm_sessions (token_hash TEXT PRIMARY KEY, expiry INTEGER NOT NULL);
   CREATE TABLE IF NOT EXISTS crm_login_limits (key TEXT PRIMARY KEY, failures INTEGER NOT NULL, expiry INTEGER NOT NULL);`);
}
export function createCRM(config=process.env, externalStorage=null){
 let runtime;
 function setup(){
  if(runtime)return runtime;
  if(config.CRM_ENABLED!=='true'||(!externalStorage&&(!config.CRM_DATA_DIR||!path.isAbsolute(config.CRM_DATA_DIR))))throw Error('Disabled');
  let origin=new URL(config.CRM_ORIGIN||'');
  if(origin.protocol!=='https:'||origin.origin!==config.CRM_ORIGIN||origin.username||origin.password)throw Error('Invalid origin');
  const match=/^scrypt:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(config.CRM_PASSWORD_HASH||'');
  if(!match)throw Error('Missing password hash');
  let sqlite,bucket;
  if(externalStorage){sqlite=externalStorage.sqlite;bucket=externalStorage.bucket}
  else{
  // Require a pre-existing private persistent directory outside this source checkout.
  const root=fs.realpathSync(config.CRM_DATA_DIR),cwd=fs.realpathSync(process.cwd());
  if(root===cwd||root.startsWith(cwd+path.sep)||!fs.statSync(root).isDirectory()||(fs.statSync(root).mode&0o077)!==0)throw Error('Unsafe storage directory');
  const dbPath=path.join(root,'amrodent-crm.sqlite');
  if(!fs.existsSync(dbPath)){const fd=fs.openSync(dbPath,'wx',0o600);fs.closeSync(fd)}
  const dbInfo=fs.lstatSync(dbPath);
  if(!dbInfo.isFile()||(dbInfo.mode&0o077)!==0)throw Error('Unsafe database permissions');
  sqlite=new DatabaseSync(dbPath);bucket=fileBucket(root);
  }
  initializeDatabase(sqlite);
  runtime={origin:origin.origin,username:config.CRM_USERNAME||'admin',authVersion:hash((config.CRM_USERNAME||'admin')+':'+config.CRM_PASSWORD_HASH),salt:Buffer.from(match[1],'hex'),password:Buffer.from(match[2],'hex'),sqlite,
   // Integrations are initially disabled. Enable separately after migration and explicit authorization.
   env:{DB:sqliteAdapter(sqlite),BUCKET:bucket}};
  return runtime;
 }
 function tokenFrom(req){
  const items=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+'='));
  if(items.length!==1)return '';
  const value=items[0].slice(COOKIE.length+1);return /^[A-Za-z0-9_-]{43}$/.test(value)?value:'';
 }
 function auth(req,r){
  const t=tokenFrom(req);if(!t)return false;
  return Boolean(r.sqlite.prepare('SELECT 1 AS ok FROM crm_sessions WHERE token_hash=? AND expiry>?').get(hash(r.authVersion+':'+t),Date.now()));
 }
 function limit(r,key,max){
  const now=Date.now();
  r.sqlite.prepare('DELETE FROM crm_login_limits WHERE expiry<=?').run(now);
  const existing=r.sqlite.prepare('SELECT failures FROM crm_login_limits WHERE key=?').get(key);
  if(existing&&existing.failures>=max)return false;
  r.sqlite.prepare('INSERT INTO crm_login_limits(key,failures,expiry) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET failures=failures+1').run(key,now+15*60000);return true;
 }
 async function serve(req,clientKey='unknown'){
  let r;try{r=setup()}catch{return disabled()}
  const u=new URL(req.url),p=u.pathname;
  if(u.origin!==r.origin||!/^\/crm(?:\/|$)/.test(p))return json({error:'Not found'},404);
  if(!['GET','POST'].includes(req.method))return json({error:'Method not allowed'},405);
  if(req.method==='POST'&&(req.headers.get('origin')!==r.origin))return json({error:'Forbidden origin'},403);
  if(p==='/crm')return redirect('/crm/');
  const target=p.slice(4)||'/';
  const isAuth=auth(req,r);
  if(req.method==='GET'&&['/login.css','/login.js'].includes(target))return sendAsset(target);
  if(target==='/login'&&req.method==='POST'){
   if(!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required'},415);
   let b;try{const raw=await req.text();if(raw.length>4000)throw Error();b=JSON.parse(raw)}catch{return json({error:'Invalid request'},400)}
   if(typeof b?.username!=='string'||typeof b?.password!=='string'||b.username.length>80||b.password.length>256)return json({error:'Invalid credentials'},401);
   if(!limit(r,'global',60)||!limit(r,'client:'+hash(String(clientKey)),8))return json({error:'Too many attempts'},429,{'Retry-After':'900'});
   const calculated=scryptSync(b.password,r.salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
   if(!timingSafeEqual(calculated,r.password)||b.username!==r.username)return json({error:'Invalid credentials'},401);
   const t=randomBytes(32).toString('base64url'),now=Date.now();
   r.sqlite.prepare('DELETE FROM crm_sessions WHERE expiry<=?').run(now);
   // Rotate an existing browser token; other devices retain their own expiring sessions.
   const previous=tokenFrom(req);if(previous)r.sqlite.prepare('DELETE FROM crm_sessions WHERE token_hash=?').run(hash(r.authVersion+':'+previous));
   r.sqlite.prepare('INSERT INTO crm_sessions(token_hash,expiry) VALUES(?,?)').run(hash(r.authVersion+':'+t),now+SESSION_MS);
   r.sqlite.prepare('DELETE FROM crm_login_limits WHERE key=?').run('client:'+hash(String(clientKey)));
   return json({ok:true},200,{'Set-Cookie':sessionCookie(t,SESSION_MS/1000)});
  }
  if(!isAuth){
   if(req.method==='GET'&&(target==='/'||target==='/index.html'))return sendAsset('/login.html');
   return json({error:'Sign in required'},401);
  }
  if(target==='/logout'&&req.method==='POST'){
   r.sqlite.prepare('DELETE FROM crm_sessions WHERE token_hash=?').run(hash(r.authVersion+':'+tokenFrom(req)));
   return json({ok:true},200,{'Set-Cookie':sessionCookie('',0),'Clear-Site-Data':'"cache"'});
  }
  if(req.method==='GET'&&(target==='/'||target==='/index.html'))return sendAsset('/index.html');
  if(req.method==='GET'&&['/app.js','/style.css','/auth-ui.js'].includes(target))return sendAsset(target);
  if(!/^\/api\/[a-z0-9/-]+$/.test(target))return json({error:'Not found'},404);
  // No direct MCP route or trusted client identity. Inject a fixed owner identity only after session validation.
  const h=new Headers({'oai-authenticated-user-id':'owner'});
  for(const name of ['origin','content-type','content-length'])if(req.headers.has(name))h.set(name,req.headers.get(name));
  const request=new Request(r.origin+target+u.search,{method:req.method,headers:h,body:req.method==='POST'?await req.arrayBuffer():undefined});
  const result=await worker.fetch(request,r.env);
  const headers=new Headers(result.headers);
  for(const [k,v] of Object.entries(SECURITY_HEADERS))headers.set(k,v);
  return new Response(result.body,{status:result.status,headers});
 }
 return {async fetch(request,clientKey){try{return await serve(request,clientKey)}catch{return json({error:'CRM request could not be completed'},500)}},
 close(){if(!externalStorage)runtime?.sqlite.close();runtime=undefined}};
}
// Express adapter: install BEFORE the marketing site's JSON parser, and never serve CRM files via public/.
export function installCRM(app,express,config=process.env){
 const crm=createCRM(config);
 app.use('/crm',express.raw({type:()=>true,limit:'2mb'}),async(req,res)=>{
  try{
   if(!req.secure)return res.status(426).set(SECURITY_HEADERS).json({error:'HTTPS required'});
   const base=config.CRM_ORIGIN||'https://invalid.local';
   const configured=new URL(base);
   if(req.get('host')!==configured.host)return res.status(421).set(SECURITY_HEADERS).json({error:'Use the configured CRM host'});
   const url=new URL(req.originalUrl,base);
   const h=new Headers();for(const name of ['cookie','origin','content-type','content-length']){const v=req.get(name);if(v)h.set(name,v)}
   const request=new Request(url,{method:req.method,headers:h,body:req.method==='POST'?(Buffer.isBuffer(req.body)?new Uint8Array(req.body):new Uint8Array()):undefined});
   const out=await crm.fetch(request,req.ip||'unknown');
   res.status(out.status);out.headers.forEach((value,key)=>res.setHeader(key,value));
   res.end(Buffer.from(await out.arrayBuffer()));
  }catch{res.status(503).set(SECURITY_HEADERS).json({error:'CRM unavailable'})}
 });
 app.use('/crm',(err,req,res,next)=>{res.status(err?.status===413?413:400).set(SECURITY_HEADERS).json({error:'Request not accepted'})});
 return crm;
}
