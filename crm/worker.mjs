const INCOMING_FIELDS=['id','name','phone','area','source','campaign','date','status','owner','next','appointment','notes'];
const STATUS_SET=new Set(['new','contacted','booked','arrived','no_show','closed']);
function normalizePhone(v){let p=String(v||'').replace(/\D/g,'');if(p.startsWith('00972'))p='0'+p.slice(5);else if(p.startsWith('972'))p='0'+p.slice(3);else if(p.length===9&&p.startsWith('5'))p='0'+p;return p;}
async function acceptLeads(db,records){if(!Array.isArray(records)||records.length>250)throw Error('Use a batch of up to 250 leads');let inserted=0,skipped=0;const seen=new Set();let stmts=[];for(const row of records){if(!row||typeof row!=='object'){skipped++;continue}let x={};for(const k of INCOMING_FIELDS){if(row[k]!=null)x[k]=String(row[k]).trim().slice(0,k==='notes'?1000:200)}const key=normalizePhone(x.phone);if(!x.name||key.length<8||key.length>15||seen.has(key)){skipped++;continue}seen.add(key);x.id=x.id||'sheet-'+key;x.status=STATUS_SET.has(x.status)?x.status:'new';stmts.push(db.prepare('INSERT OR IGNORE INTO incoming_leads(lead_key,payload,imported_at) VALUES(?,?,?)').bind(key,JSON.stringify(x),new Date().toISOString()));}for(let i=0;i<stmts.length;i+=50){const results=await db.batch(stmts.slice(i,i+50));for(const r of results)if(r.meta.changes)inserted++;else skipped++;}return {inserted,skipped,total:records.length};}
const importSchema={type:'object',properties:{records:{type:'array',maxItems:250,items:{type:'object',properties:Object.fromEntries(INCOMING_FIELDS.map(k=>[k,{type:'string'}])),required:['name','phone'],additionalProperties:false}}},required:['records'],additionalProperties:false};
async function mcp(request,env){let msg;try{msg=await request.json()}catch{return new Response('Invalid JSON',{status:400})}const id=msg.id??null;const result=value=>Response.json({jsonrpc:'2.0',id,result:value},{headers:{'Cache-Control':'no-store'}});const err=(code,message)=>Response.json({jsonrpc:'2.0',id,error:{code,message}});if(msg.method==='server/discover')return result({supportedVersions:['2026-07-28'],capabilities:{tools:{}}});if(msg.method==='tools/list')return result({tools:[{name:'import_amrodent_leads',description:'Import a batch of authorized lead records from the private official AmroDent Google Sheet. De-duplicates by phone, preserves existing CRM statuses and follow-ups; no clinical records. Up to 250 records.',inputSchema:importSchema},{name:'amrodent_import_status',description:'Return count of unique leads received by the secure sheet import queue (no personal data).',inputSchema:{type:'object',properties:{}}}]});if(msg.method==='tools/call'){if(!request.headers.get('oai-authenticated-user-id'))return result({isError:true,content:[{type:'text',text:'Authenticated owner required'}]});try{let out;if(msg.params?.name==='import_amrodent_leads')out=await acceptLeads(env.DB,msg.params.arguments?.records);else if(msg.params?.name==='amrodent_import_status')out=await env.DB.prepare('SELECT COUNT(*) AS count FROM incoming_leads').first();else return err(-32601,'Unknown tool');return result({content:[{type:'text',text:JSON.stringify(out)}],structuredContent:out})}catch(e){return result({isError:true,content:[{type:'text',text:'Import failed. Check input format or retry safely.'}]})}}return err(-32601,'Method not found')}
// Official WhatsApp Cloud API integration. Off until the owner configures secrets and explicitly enables sends.
function whatsappConfig(env){
 const token=String(env.WHATSAPP_ACCESS_TOKEN||''),phoneId=String(env.WHATSAPP_PHONE_NUMBER_ID||''),version=String(env.WHATSAPP_GRAPH_VERSION||'v27.0'),template=String(env.WHATSAPP_TEMPLATE_NAME||''),language=String(env.WHATSAPP_TEMPLATE_LANGUAGE||'he');
 const configured=Boolean(token&&/^\d{5,30}$/.test(phoneId)&&/^v\d+\.\d+$/.test(version));
 const readyToSend=configured&&env.WHATSAPP_ENABLE_SEND==='true'&&/^[a-z0-9_]{1,512}$/.test(template)&&/^[a-z]{2,3}(?:_[A-Za-z]{2,4})?$/.test(language);
 return {token,phoneId,version,template,language,configured,readyToSend};
}
function whatsappNumber(value){let p=String(value||'').replace(/\D/g,'');if(p.startsWith('00'))p=p.slice(2);else if(p.startsWith('0'))p='972'+p.slice(1);else if(/^5\d{8}$/.test(p))p='972'+p;return /^[1-9]\d{7,14}$/.test(p)?p:''}
async function whatsappRequest(config,suffix,body){
 const target='https://graph.facebook.com/'+config.version+'/'+config.phoneId+suffix;
 const headers={'Authorization':'Bearer '+config.token,'Content-Type':'application/json'};
 const result=await fetch(target,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!result.ok)throw Error('Meta API request failed');
 return await result.json();
}
// Meta campaign creation is intentionally disabled until a verified connection is provisioned.
function metaConfig(env){
 const token=String(env.META_ADS_ACCESS_TOKEN||''),account=String(env.META_AD_ACCOUNT_ID||'').replace(/^act_/,''),
 version=String(env.META_GRAPH_VERSION||'v27.0'),configured=Boolean(token&&/^\d{5,30}$/.test(account)&&/^v\d+\.\d+$/.test(version));
 return {configured,canCreate:configured&&env.META_ENABLE_PAUSED_CREATE==='true',token,account,version};
}
async function metaRequest(c,suffix,body){
 const res=await fetch('https://graph.facebook.com/'+c.version+'/act_'+c.account+suffix,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+c.token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw Error('Meta rejected request');return res.json();
}
export function handler(assets){return {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname;if(path==='/mcp'&&request.method==='POST')return mcp(request,env);const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 if(!path.startsWith("/api/")){const a=assets[path==="/" ? "/index.html":path];return a?new Response(a[1],{headers:{"Content-Type":a[0],"Cache-Control":"no-cache","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}}):new Response("Not found",{status:404})}
 // These two service endpoints rely on the existing owner-private Sites access gate.
// Only use while the Site is owner-private. Dispatch validates the Site service token.
 if(path==="/api/private-import-status"&&request.method==="GET"){try{return json(await env.DB.prepare("SELECT COUNT(*) AS count FROM incoming_leads").first())}catch{return json({error:"Storage unavailable"},503)}}
 if(path==="/api/private-import"&&request.method==="POST"){if(request.headers.get("Origin")&&request.headers.get("Origin")!==url.origin)return json({error:"Forbidden origin"},403);if(!request.headers.get("Content-Type")?.startsWith("application/json"))return json({error:"JSON required"},415);try{let raw=await request.text();if(raw.length>500000)return json({error:"Batch too large"},413);const b=JSON.parse(raw);return json(await acceptLeads(env.DB,b.records));}catch{return json({error:"Invalid batch or storage unavailable"},400)}}
 // Market reports contain public advertising analysis only; owner-private dispatch authorizes service writes.
 if((path==="/api/private-market-report"||path==="/api/market-report")&&request.method==="GET"){
  try{const obj=await env.BUCKET?.get("market/latest.json");return json({report:obj?await obj.json():null})}catch{return json({error:"Report unavailable"},503)}
 }
 if(path==="/api/private-market-report"&&request.method==="POST"){
  if(request.headers.get("Origin")&&request.headers.get("Origin")!==url.origin)return json({error:"Forbidden origin"},403);
  if(!env.BUCKET)return json({error:"Storage unavailable"},503);
  if(!request.headers.get("Content-Type")?.startsWith("application/json"))return json({error:"JSON required"},415);
  try{const raw=await request.text();if(raw.length>120000)return json({error:"Report too large"},413);const r=JSON.parse(raw);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!["verified","partial","unavailable"].includes(r.coverage)||typeof r.summary!=="string"||!Array.isArray(r.ads)||!Array.isArray(r.recommendations)||r.ads.length>150||r.recommendations.length>15)return json({error:"Invalid report"},400);
   const out={date:r.date,updatedAt:new Date().toISOString(),coverage:r.coverage,summary:r.summary.slice(0,3000),ads:r.ads.filter(a=>a&&typeof a.name==="string").map(a=>({name:a.name,id:String(a.id||""),url:String(a.url||""),format:String(a.format||""),offer:String(a.offer||""),strength:String(a.strength||""),weakness:String(a.weakness||""),change:String(a.change||""),evidence:String(a.evidence||"")})),recommendations:r.recommendations.map(a=>({title:String(a?.title||""),format:String(a?.format||""),copy:String(a?.copy||""),reason:String(a?.reason||"")}))};
   await env.BUCKET.put("market/latest.json",JSON.stringify(out),{httpMetadata:{contentType:"application/json"}});return json({stored:true,date:out.date,count:out.ads.length});
  }catch{return json({error:"Invalid report or storage unavailable"},400)}
 }
 // Owner-private dispatch protects the catalog write/read metadata service route.
 if(path==="/api/private-catalog"&&request.method==="POST"){
  if(request.headers.get("Origin")&&request.headers.get("Origin")!==url.origin)return json({error:"Forbidden origin"},403);
  if(!env.BUCKET)return json({error:"Catalog storage unavailable"},503);
  if(!request.headers.get("Content-Type")?.startsWith("application/pdf"))return json({error:"PDF required"},415);
  const size=Number(request.headers.get("Content-Length")||0);if(size>12582912)return json({error:"Catalog too large"},413);
  const data=await request.arrayBuffer();if(data.byteLength<5||data.byteLength>12582912||new TextDecoder().decode(data.slice(0,5))!=="%PDF-")return json({error:"Invalid PDF"},400);
  await env.BUCKET.put("clinic/AmroDent.pdf",data,{httpMetadata:{contentType:"application/pdf"}});return json({stored:true,bytes:data.byteLength});
 }
 if(path==="/api/private-catalog"&&request.method==="GET"){const obj=await env.BUCKET?.head("clinic/AmroDent.pdf");return json({available:!!obj,bytes:obj?.size||0})}
 const user=request.headers.get("oai-authenticated-user-id");if(!user)return json({error:"Sign in required"},401);
 const db=env.DB;if(!db)return json({error:"Storage unavailable"},503);
 if(request.method!=="GET"&&request.headers.get("Origin")!==url.origin)return json({error:"Forbidden origin"},403);
 try{
 if(path==="/api/meta/status"&&request.method==="GET"){
  const c=metaConfig(env);return json({configured:c.configured,canCreate:c.canCreate,canActivate:false});
 }
 if(path==="/api/meta/test"&&request.method==="POST"){
  const c=metaConfig(env);if(!c.configured)return json({error:"Meta is not configured"},409);
  try{const a=await metaRequest(c,'?fields=account_id,name,currency,account_status');if(String(a.account_id)!==c.account)return json({error:"Account mismatch"},502);return json({verified:true,name:String(a.name||'').slice(0,100),currency:String(a.currency||''),accountStatus:a.account_status});}catch{return json({error:"Meta account could not be verified"},502)}
 }
 if(path==="/api/meta/create-paused"&&request.method==="POST"){
  const c=metaConfig(env);if(!c.canCreate)return json({error:"Paused creation is disabled"},409);
  const b=await request.json();if(b.confirm!==true||typeof b.draftId!=="string")return json({error:"Explicit confirmation is required"},400);
  const row=await db.prepare("SELECT payload FROM crm_state WHERE user_id=?").bind(user).first();
  const d=row?JSON.parse(row.payload).campaignDrafts?.find(x=>x.id===b.draftId):null;
  if(!d||!String(d.name||'').trim()||d.objective!=="OUTCOME_LEADS")return json({error:"Valid saved lead campaign required"},400);
  const old=await db.prepare("SELECT state,meta_id FROM meta_campaign_jobs WHERE user_id=? AND draft_id=?").bind(user,b.draftId).first();
  if(old)return json({state:old.state,metaId:old.meta_id||"",duplicate:true});
  let account;try{account=await metaRequest(c,'?fields=account_id,currency,account_status');}catch{return json({error:"Check Meta account before creating"},502)}
  if(String(account.account_id)!==c.account||account.currency!=="ILS"||Number(account.account_status)!==1)return json({error:"Verify active ILS account first"},409);
  const t=new Date().toISOString(),claim=await db.prepare("INSERT OR IGNORE INTO meta_campaign_jobs(user_id,draft_id,state,created_at,updated_at) VALUES(?,?,?,?,?)").bind(user,b.draftId,"pending",t,t).run();
  if(!claim.meta.changes)return json({error:"Creation already attempted; reconcile in Meta"},409);
  try{const data=await metaRequest(c,'/campaigns',{name:String(d.name).trim().slice(0,180),objective:"OUTCOME_LEADS",buying_type:"AUCTION",special_ad_categories:[],status:"PAUSED"});
   if(!/^\d+$/.test(String(data.id||'')))throw Error('Missing campaign id');
   await db.prepare("UPDATE meta_campaign_jobs SET state=?,meta_id=?,updated_at=? WHERE user_id=? AND draft_id=?").bind("paused",String(data.id),new Date().toISOString(),user,b.draftId).run();
   return json({state:"paused",metaId:String(data.id),shellOnly:true});
  }catch{await db.prepare("UPDATE meta_campaign_jobs SET state=?,updated_at=? WHERE user_id=? AND draft_id=?").bind("review",new Date().toISOString(),user,b.draftId).run();return json({error:"Meta result unconfirmed; check Ads Manager before attempting again"},502)}
 }
 if(path==="/api/catalog"&&request.method==="GET"){const obj=await env.BUCKET?.get("clinic/AmroDent.pdf");if(!obj)return json({error:"Catalog unavailable"},404);return new Response(obj.body,{headers:{"Content-Type":"application/pdf","Content-Disposition":"attachment; filename=AmroDent.pdf","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}})}
 if(path==="/api/catalog/status"&&request.method==="GET"){const obj=await env.BUCKET?.head("clinic/AmroDent.pdf");return json({available:!!obj,bytes:obj?.size||0})}
 if(path==="/api/whatsapp/status"&&request.method==="GET"){
   const c=whatsappConfig(env);return json({configured:c.configured,sendEnabled:c.readyToSend,template:c.readyToSend?c.template:"",language:c.readyToSend?c.language:"",inbound:false});
 }
 if(path==="/api/whatsapp/test"&&request.method==="POST"){
   const c=whatsappConfig(env);if(!c.configured)return json({error:"WhatsApp is not configured"},409);
   try{const data=await whatsappRequest(c,'?fields=id,display_phone_number,verified_name');if(String(data.id)!==c.phoneId)return json({error:"Phone identity could not be verified"},502);return json({verified:true,displayPhone:String(data.display_phone_number||'').slice(0,40),verifiedName:String(data.verified_name||'').slice(0,100)});}catch{return json({error:"Could not verify this Meta connection"},502)}
 }
 if(path==="/api/whatsapp/send-template"&&request.method==="POST"){
   const c=whatsappConfig(env);if(!c.readyToSend)return json({error:"WhatsApp sending is disabled"},409);
   const b=await request.json();if(b.confirm!==true||b.optIn!==true||typeof b.leadId!=="string")return json({error:"Explicit confirmation and contact consent required"},400);
   const row=await db.prepare("SELECT payload FROM crm_state WHERE user_id=?").bind(user).first();
   const lead=row?JSON.parse(row.payload).leads.find(x=>x.id===b.leadId):null;
   const destination=whatsappNumber(lead?.phone);if(!lead||!destination)return json({error:"Lead or phone not found"},404);
   try{const data=await whatsappRequest(c,'/messages',{messaging_product:'whatsapp',to:destination,type:'template',template:{name:c.template,language:{code:c.language}}});const accepted=Boolean(data.messages?.[0]?.id);return accepted?json({accepted:true}):json({error:"No acceptance response"},502);}catch{return json({error:"Meta did not confirm acceptance. Check WhatsApp Manager before retrying."},502)}
 }
 if(path==="/api/incoming"&&request.method==="GET"){const r=await db.prepare("SELECT lead_key,payload FROM incoming_leads ORDER BY imported_at DESC LIMIT 12000").all();return json({records:r.results.map(x=>({key:x.lead_key,record:JSON.parse(x.payload)}))})}
 if(path==="/api/state"&&request.method==="GET"){const r=await db.prepare("SELECT revision,payload FROM crm_state WHERE user_id=?").bind(user).first();return json(r?{revision:r.revision,state:JSON.parse(r.payload)}:{revision:0,state:null})}
 if(path==="/api/state"&&request.method==="POST"){const text=await request.text();if(text.length>1500000)return json({error:"Maximum size exceeded"},413);const b=JSON.parse(text);if(!Number.isInteger(b.revision)||b.revision<0||!b.state||!Array.isArray(b.state.leads)||b.state.leads.length>12000||b.state.leads.some(x=>!x||typeof x.id!=="string"||typeof x.name!=="string"&&x.name!=null))return json({error:"Invalid records"},400);const payload=JSON.stringify(b.state),next=b.revision+1;let r;if(b.revision===0)r=await db.prepare("INSERT OR IGNORE INTO crm_state(user_id,revision,payload,updated_at) VALUES(?,?,?,?)").bind(user,next,payload,new Date().toISOString()).run();else r=await db.prepare("UPDATE crm_state SET revision=?,payload=?,updated_at=? WHERE user_id=? AND revision=?").bind(next,payload,new Date().toISOString(),user,b.revision).run();if(!r.meta.changes)return json({error:"Revision conflict"},409);return json({revision:next})}
 if(path==="/api/sheet-config"&&request.method==="GET"){const r=await db.prepare("SELECT endpoint FROM sheet_connection WHERE user_id=?").bind(user).first();return json({connected:!!r,endpoint:r?.endpoint||""})}
 if(path==="/api/sheet-config"&&request.method==="POST"){const b=await request.json();if(b.clear===true){await db.prepare("DELETE FROM sheet_connection WHERE user_id=?").bind(user).run();return json({connected:false})}if(typeof b.endpoint!=="string"||!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(b.endpoint)||typeof b.secret!=="string"||b.secret.length<24||b.secret.length>200)return json({error:"Invalid connection details"},400);await db.prepare("INSERT INTO sheet_connection(user_id,endpoint,secret,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET endpoint=excluded.endpoint,secret=excluded.secret,updated_at=excluded.updated_at").bind(user,b.endpoint,b.secret,new Date().toISOString()).run();return json({connected:true})}
 if(path==="/api/sheet-sync"&&request.method==="POST"){const r=await db.prepare("SELECT endpoint,secret FROM sheet_connection WHERE user_id=?").bind(user).first();if(!r)return json({error:"No sheet configured"},404);const res=await fetch(r.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({secret:r.secret}),redirect:"follow",signal:AbortSignal.timeout(20000)});if(!res.ok)return json({error:"Google Sheet request failed"},502);const txt=await res.text();if(txt.length>2e6)return json({error:"Sheet too large"},413);let b;try{b=JSON.parse(txt)}catch{return json({error:"Invalid Apps Script response"},502)}if(!b.ok||!Array.isArray(b.rows)||b.rows.length>12001||b.rows.some(row=>!Array.isArray(row)))return json({error:"Google Sheet access denied or invalid rows"},502);return json({rows:b.rows})}
 return json({error:"Not found"},404)
 }catch(e){return json({error:"Request could not be completed"},500)}
}}}

