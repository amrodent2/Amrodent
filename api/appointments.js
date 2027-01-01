import {bridgeCampaign} from '../lib/lead-attribution.js';
import crypto from 'node:crypto';

const ERROR='לא הצלחנו להעביר את הפנייה כרגע. אנא נסו שוב או חייגו 02-6510251.';
const origins=new Set(['https://www.amrodent.co.il','https://amrodent.co.il']);
const attempts=new Map();
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
function normalizePhone(v){
 let p=clean(v,40).replace(/[\s().-]/g,'');
 if(p.startsWith('00972'))p='+972'+p.slice(5);
 if(p.startsWith('972'))p='+'+p;
 if(p.startsWith('+972'))p='0'+p.slice(4).replace(/^0/,'');
 return /^0[2-9]\d{7,8}$/.test(p)&&!/^0(\d)\1+$/.test(p)?p:'';
}
function rateLimited(ip){
 const now=Date.now();
 for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);
 if(attempts.size>10000)attempts.clear();
 const r=attempts.get(ip)||{until:now+600000,n:0};
 r.n++;attempts.set(ip,r);return r.n>6;
}
function answer(res,status,data){return res.status(status).json(data);}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store, private');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return answer(res,405,{ok:false,error:'Method not allowed'});}
 if(!origins.has(req.headers.origin)||req.headers['sec-fetch-site']==='cross-site')return answer(res,403,{ok:false,error:ERROR});
 if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))return answer(res,415,{ok:false,error:ERROR});
 let b=req.body;try{if(typeof b==='string')b=JSON.parse(b);}catch{return answer(res,400,{ok:false,error:ERROR});}
 if(!b||typeof b!=='object'||Array.isArray(b)||JSON.stringify(b).length>16000)return answer(res,400,{ok:false,error:ERROR});
 if(clean(b.website_url,120))return answer(res,400,{ok:false,error:ERROR});
 const fullName=clean(b.fullName,120),phone=normalizePhone(b.phone);
 if(fullName.length<2||!/\p{L}/u.test(fullName))return answer(res,400,{ok:false,error:'אנא הזינו שם מלא.'});
 if(!phone)return answer(res,400,{ok:false,error:'אנא הזינו מספר טלפון ישראלי תקין.'});
 if(b.consent!==true)return answer(res,400,{ok:false,error:'יש לאשר את מדיניות הפרטיות לפני השליחה.'});
 const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0].trim();
 if(rateLimited(ip))return answer(res,429,{ok:false,error:'נשלחו יותר מדי פניות. אנא נסו מאוחר יותר או חייגו 02-6510251.'});
 const webhook=process.env.GOOGLE_SHEETS_WEBHOOK_URL,secret=process.env.WEBSITE_WRITE_KEY;
 let u;try{u=new URL(webhook);}catch{}
 if(!u||u.origin!=='https://script.google.com'||!/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname)||u.search||u.hash||u.username||u.password||!secret||secret.length<32)
  return answer(res,503,{ok:false,error:ERROR});
 const id='AMD-'+crypto.randomBytes(12).toString('hex').toUpperCase();
 const utm={};for(const k of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content']){const v=clean(b.utm?.[k],120);if(v)utm[k]=v;}
 // Preserve Meta IDs as a single text value in the bridge's existing campaign cell.
 const sourcePage=clean(b.sourcePage,120);
 if(utm.utm_campaign||sourcePage.startsWith('/smile'))utm.utm_campaign=bridgeCampaign(utm,sourcePage);
 const entry={id,createdAt:new Date().toISOString(),fullName,phone,city:clean(b.city,80),treatment:clean(b.treatment,140),callbackWindow:clean(b.callbackWindow,80),consent:true,sourcePage,utm};
 try{
  const upstream=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'append',secret,entry}),redirect:'manual',signal:AbortSignal.timeout(15000)});
  let result=upstream;
  if([301,302,303].includes(upstream.status)){
   const location=new URL(upstream.headers.get('location')||'',u);
   if(location.origin!=='https://script.googleusercontent.com'||location.username||location.password)throw Error('Unexpected redirect');
   result=await fetch(location,{method:'GET',redirect:'error',signal:AbortSignal.timeout(15000)});
  }
  const response=await result.json();
  if(!result.ok||response?.ok!==true||response.id!==id)throw Error('Unconfirmed write');
  // Delivery of an owner-only alert must never undo a confirmed intake.
  if(req.headers.host==='www.amrodent.co.il'||req.headers.host==='amrodent.co.il'){
   try{
    const {notifyOwner}=await import('../lib/owner-push.js');
    const {waitUntil}=await import('@vercel/functions');
    waitUntil(notifyOwner().catch(()=>console.warn('Owner push unavailable')));
   }catch{console.warn('Owner notification unavailable')}
  }
  return answer(res,200,{ok:true,referenceId:id});
 }catch{console.error('Appointment webhook delivery not confirmed');return answer(res,502,{ok:false,error:ERROR});}
}
