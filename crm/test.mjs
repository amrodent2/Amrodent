import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {randomBytes,scryptSync} from 'node:crypto';
import {createCRM} from './router.mjs';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'amrodent-crm-test-'));fs.chmodSync(dir,0o700);
const password=randomBytes(24).toString('base64url'),salt=randomBytes(16),key=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
const base='https://crm-test.invalid';
const config={CRM_ENABLED:'true',CRM_ORIGIN:base,CRM_DATA_DIR:dir,CRM_PASSWORD_HASH:'scrypt:'+salt.toString('hex')+':'+key.toString('hex'),CRM_USERNAME:'admin'};
let crm=createCRM(config);
let cookie='';
function req(url,method='GET',data,headers={}){
 return new Request(base+url,{method,headers:{...(cookie?{cookie}:{}),...(method==='POST'?{'content-type':'application/json',origin:base}:{}),...headers},body:method==='POST'?JSON.stringify(data??{}):undefined});
}
try{
 assert.equal((await createCRM({}).fetch(req('/crm/'))).status,503);
 assert.match(await (await crm.fetch(req('/crm/'))).text(),/دخول الإدارة/);
 for(const p of ['/crm/api/state','/crm/api/incoming','/crm/api/private-import-status','/crm/api/private-market-report','/crm/app.js','/crm/mcp'])assert.equal((await crm.fetch(req(p))).status,401);
 let forged=await crm.fetch(req('/crm/api/state','GET',undefined,{'oai-authenticated-user-id':'owner'}));assert.equal(forged.status,401);
 assert.equal((await crm.fetch(req('/crm/login','POST',{username:'admin',password},{origin:'https://untrusted.invalid'}))).status,403);
 assert.equal((await crm.fetch(req('/crm/login','POST',{username:'admin',password:'wrong'}),'test')).status,401);
 let login=await crm.fetch(req('/crm/login','POST',{username:'admin',password}),'test');assert.equal(login.status,200);
 const raw=login.headers.get('set-cookie');assert.match(raw,/HttpOnly; Secure; SameSite=Strict/);cookie=raw.split(';')[0];
 assert.match(await(await crm.fetch(req('/crm/'))).text(),/نظام إدارة العيادة/);
 const js=await (await crm.fetch(req('/crm/app.js'))).text();assert.match(js,/\/crm\/api\/state/);assert.ok(!js.includes('localStorage'));
 assert.equal((await crm.fetch(req('/crm/api/state','POST',{revision:0,state:{leads:[]}},{origin:'https://bad.invalid'}))).status,403);
 let save=await crm.fetch(req('/crm/api/state','POST',{revision:0,state:{leads:[{id:'synthetic-test',name:'Synthetic test',phone:'0500000000',status:'new'}]}}));assert.equal(save.status,200);
 assert.equal((await crm.fetch(req('/crm/api/state','POST',{revision:0,state:{leads:[]}}))).status,409);
 assert.equal((await crm.fetch(req('/crm/api/whatsapp/status'))).status,200);
 assert.equal((await(await crm.fetch(req('/crm/api/whatsapp/status'))).json()).sendEnabled,false);
 crm.close();crm=createCRM(config);
 const saved=await(await crm.fetch(req('/crm/api/state'))).json();assert.equal(saved.state.leads.length,1);
 assert.equal((await crm.fetch(req('/crm/api/private-import','POST',{records:[{name:'Synthetic test',phone:'0500000000'}]}))).status,200);
 assert.equal((await(await crm.fetch(req('/crm/api/private-import-status'))).json()).count,1);
 assert.equal((await crm.fetch(req('/crm/logout','POST'))).status,200);
 assert.equal((await crm.fetch(req('/crm/api/state'))).status,401);
 console.log('PASS: disabled-by-default, login, cookie security, origin checks, forged identity rejection, state revision, persistence after restart, private intake, disabled sending and logout.');
}finally{crm.close();fs.rmSync(dir,{recursive:true,force:true})}
