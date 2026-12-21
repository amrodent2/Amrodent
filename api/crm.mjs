// Vercel Node Function. A rewrite passes the CRM suffix, which is validated
// before constructing a canonical same-origin request. No SQL files are persisted.
import {createSheetsCRM} from '../crm/sheets-state.mjs';
const gateway=createSheetsCRM(process.env);
const security={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Type':'application/json; charset=utf-8'};
export default async function handler(req,res){
 try{
  if(!['GET','POST'].includes(req.method)){res.writeHead(405,security);res.end('{"error":"Method not allowed"}');return}
  const origin=process.env.CRM_ORIGIN;
  if(process.env.CRM_ENABLED!=='true'||!origin){res.writeHead(503,security);res.end('{"error":"CRM setup pending"}');return}
  const canonical=new URL(origin);
  if(req.headers.host!==canonical.host){res.writeHead(421,security);res.end('{"error":"Use the configured CRM origin"}');return}
  const raw=new URL(req.url,origin);
  const pathFromRewrite=raw.searchParams.get('crmPath')??'';
  if(raw.searchParams.getAll('crmPath').length>1||!/^([a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*\/?)?$/.test(pathFromRewrite)||pathFromRewrite.split('/').some(x=>x==='.'||x==='..')){res.writeHead(404,security);res.end('{"error":"Not found"}');return}
  raw.searchParams.delete('crmPath');
  let suffix=pathFromRewrite;
  if(raw.pathname.startsWith('/crm/'))suffix=raw.pathname.slice(5);
  if(!/^([a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*\/?)?$/.test(suffix)||suffix.split('/').some(x=>x==='.'||x==='..')){res.writeHead(404,security);res.end('{"error":"Not found"}');return}
  const h=new Headers();for(const k of ['cookie','origin','content-type']){const v=req.headers[k];if(typeof v==='string')h.set(k,v)}
  let body;
  if(req.method==='POST'){
   if(Buffer.isBuffer(req.body))body=req.body;
   else if(typeof req.body==='string')body=Buffer.from(req.body);
   else if(req.body&&typeof req.body==='object')body=Buffer.from(JSON.stringify(req.body));
   else {const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>2000000)throw Error('Body too large');chunks.push(chunk)}body=Buffer.concat(chunks)}
   if(body.length>2000000){res.writeHead(413,security);res.end('{"error":"Body too large"}');return}
  }
  const url=new URL('/crm/'+suffix,origin);url.search=raw.search;
  const result=await gateway.fetch(new Request(url,{method:req.method,headers:h,body}),String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').slice(0,200));
  const outHeaders=Object.fromEntries(result.headers.entries());
  res.writeHead(result.status,outHeaders);res.end(Buffer.from(await result.arrayBuffer()));
 }catch{res.writeHead(503,security);res.end('{"error":"CRM unavailable"}')}
}
