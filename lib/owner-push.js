import crypto from 'node:crypto';
import {get,put,del} from '@vercel/blob';
import webpush from 'web-push';

const origin='https://www.amrodent.co.il';
const prefix='owner-push/v1/';
function storageKey(){
 const secret=process.env.CRM_SESSION_SECRET;
 if(!secret||secret.length<43||!process.env.BLOB_READ_WRITE_TOKEN)throw Error('Missing push configuration');
 return crypto.createHmac('sha256',secret).update('amrodent/owner-push/v1').digest();
}
async function read(path){
 const result=await get(prefix+path,{access:'private',useCache:false,abortSignal:AbortSignal.timeout(4000)});
 if(!result)return null;
 if(result.statusCode!==200)throw Error('Storage read');
 const b=Buffer.from(await new Response(result.stream).arrayBuffer());
 const cipher=crypto.createDecipheriv('aes-256-gcm',storageKey(),b.subarray(0,12));
 cipher.setAAD(Buffer.from(path));cipher.setAuthTag(b.subarray(12,28));
 return JSON.parse(Buffer.concat([cipher.update(b.subarray(28)),cipher.final()]).toString());
}
async function write(path,value,overwrite=false){
 const iv=crypto.randomBytes(12),cipher=crypto.createCipheriv('aes-256-gcm',storageKey(),iv);
 cipher.setAAD(Buffer.from(path));
 const data=Buffer.concat([cipher.update(JSON.stringify(value)),cipher.final()]);
 await put(prefix+path,Buffer.concat([iv,cipher.getAuthTag(),data]),{access:'private',addRandomSuffix:false,allowOverwrite:overwrite,contentType:'application/octet-stream',abortSignal:AbortSignal.timeout(5000)});
}
export function validateSubscription(s){
 try{
  const u=new URL(s.endpoint);
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||u.search||s.endpoint.length>2048)return null;
  if(!['web.push.apple.com','fcm.googleapis.com','updates.push.services.mozilla.com'].includes(u.hostname))return null;
  if(!/^\/[a-zA-Z0-9_:/=.-]{10,}$/.test(u.pathname))return null;
  const {auth,p256dh}=s.keys;
  if(!/^[\w-]{22}$/.test(auth)||!/^[\w-]{87}$/.test(p256dh))return null;
  crypto.ECDH.convertKey(Buffer.from(p256dh,'base64url'),'prime256v1');
  return {endpoint:u.href,keys:{auth,p256dh}};
 }catch{return null}
}
async function send(sub,keys,type){
 return webpush.sendNotification(sub,JSON.stringify({type}),{
  vapidDetails:{...keys,subject:origin},TTL:type==='test'?90:1800,urgency:'high',timeout:4000
 });
}
export async function managePush(body){
 storageKey();
 if(body.op==='setup'){
  let keys=await read('keys');
  if(!keys){
   try{await write('keys',webpush.generateVAPIDKeys())}catch{ /* concurrent setup */ }
   keys=await read('keys');
  }
  return {publicKey:keys.publicKey};
 }
 const sub=validateSubscription(body.subscription);
 if(!sub)throw Error('Invalid subscription');
 const slot='device-'+crypto.createHash('sha256').update(sub.endpoint).digest('hex');
 if(body.op==='disable'){await del(prefix+slot);return {ok:true}}
 if(body.op==='status')return {registered:(await read(slot))?.endpoint===sub.endpoint};
 if(body.op!=='enable'&&body.op!=='test')throw Error('Unknown operation');
 const keys=await read('keys');
 if(!keys||body.publicKey!==keys.publicKey)throw Error('Outdated subscription');
 if(body.op==='test'&&!(await read(slot)))throw Error('Device not registered');
 await send(sub,keys,'test');
 if(body.op==='enable')await write(slot,sub,true);
 return {ok:true};
}
export async function notifyOwner(){
 if(!process.env.BLOB_READ_WRITE_TOKEN||!process.env.CRM_SESSION_SECRET)return;
 const {list}=await import('@vercel/blob');
 const result=await list({prefix:prefix+'device-',limit:10,abortSignal:AbortSignal.timeout(3500)});
 if(!result.blobs.length)return;
 const keys=await read('keys');
 if(!keys)return;
 await Promise.allSettled(result.blobs.map(async blob=>{
  const sub=validateSubscription(await read(blob.pathname.slice(prefix.length)));
  if(!sub)return;
  try{await send(sub,keys,'website')}catch(err){
   if([404,410].includes(err.statusCode))await del(blob.pathname);
   else console.warn('Owner push unavailable');
  }
 }));
}
