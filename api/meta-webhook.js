import {intakeRoutes} from '../lib/meta-lead-routes.js';
import {createHmac,timingSafeEqual} from 'node:crypto';
export const config={api:{bodyParser:false}};
const pages=['1286826131174404','1276593365542809'];
// Keep the new account scoped to the verified AmroDent page.
const currentPage='1286826131174404';
const currentAccount='2192206848014152';
const accounts=['1597626295245179','558648730409707'];
const eq=(a,b)=>typeof a==='string'&&typeof b==='string'&&!!b&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const numeric=x=>/^\d{1,24}$/.test(String(x));
async function request(url,token,body){
 const r=await fetch(url,{method:body?'POST':'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(7000),
 headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body&&typeof body==='string'?{'Content-Type':'application/json'}:{})},body});
 if(!r.ok)throw Error('upstream');
 return r.json();
}
async function save(rows,e){
 if(!rows.length)return;
 const id=e.CRM_STORAGE_SHEET;
 if(!id||!e.CRM_SOURCE_SHEET||id===e.CRM_SOURCE_SHEET||id==='1eqfBeA48XwjcfvPp7dK-L-vDqrnL0ppCjH54anrjcE0'||!e.CRM_META_REFRESH_TOKEN)throw Error();
 const {access_token:t}=await request('https://oauth2.googleapis.com/token',null,new URLSearchParams({grant_type:'refresh_token',refresh_token:e.CRM_META_REFRESH_TOKEN,client_id:e.CRM_GOOGLE_CLIENT_ID,client_secret:e.CRM_GOOGLE_CLIENT_SECRET}));
 if(!t)throw Error();
 const root='https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(id);
 const {sheets}=await request(root+'?fields=sheets(properties(title))',t);
 const titles=sheets.map(x=>x.properties.title);
 if(!titles.includes('Updates'))throw Error();
 if(!titles.includes('Meta Inbox'))await request(root+':batchUpdate',t,JSON.stringify({requests:[{addSheet:{properties:{title:'Meta Inbox'}}}]}));
 const uri=root+'/values/'+encodeURIComponent("'Meta Inbox'!");
 const existing=await request(uri+'A1:A20000',t);
 const known=new Set((existing.values||[]).map(v=>v[0]));
 if((existing.values?.length||0)+rows.length>=20000)throw Error();
 const values=[];
 if(!known.size)values.push(['id','date','name','phone','area','account','campaign','page','form']);
 for(const row of rows)if(!known.has(row[0])){known.add(row[0]);values.push(row)}
 if(values.length){
 const out=await request(uri+'A:I:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',t,JSON.stringify({values}));
 if(out.updates?.updatedRows!==values.length)throw Error();
 }
}
// The 4152 integration uses Meta's native Sheet sync and owner-authenticated
// readMetaForm(). Store only a receipt, never a second copy of patient data.
async function receipt4152(v,e){
 const targets=intakeRoutes(e).filter(r=>r.form===String(v.form_id));
 if(!targets.length||e.META_LEAD_PAGE_ID!==currentPage||
    String(e.META_AD_ACCOUNT_ID||'').replace(/^act_/,'')!==currentAccount)return;
 if(!e.META_LEADS_PAGE_TOKEN||!e.META_4152_READ_TOKEN)throw Error();
 const graph='https://graph.facebook.com/v27.0/';
 const lead=await request(graph+v.leadgen_id+'?fields=id,form_id,ad_id,campaign_id',e.META_LEADS_PAGE_TOKEN);
 if(String(lead.id)!==String(v.leadgen_id)||String(lead.form_id)!==String(v.form_id))throw Error();
 const adId=lead.ad_id||v.ad_id;
 if(!numeric(adId)||String(adId)==='0')return;
 if(lead.campaign_id&&!targets.some(r=>r.campaign===String(lead.campaign_id)))return;
 const ad=await request(graph+adId+'?fields=id,account_id,campaign_id',e.META_4152_READ_TOKEN);
 if(String(ad.id)!==String(adId)||String(ad.account_id)!==currentAccount||
    !numeric(ad.campaign_id)||!targets.some(r=>r.campaign===String(ad.campaign_id))||
    (lead.campaign_id&&String(lead.campaign_id)!==String(ad.campaign_id)))return;
 const {put}=await import('@vercel/blob');
 const digest=createHmac('sha256',e.META_APP_SECRET).update('receipt/'+String(v.leadgen_id)).digest('hex');
 await put('crm-meta/4152/latest.json',JSON.stringify({digest,receivedAt:new Date().toISOString()}),
 {access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'application/json',abortSignal:AbortSignal.timeout(4500)});
 console.info('Meta 4152 signed lead notification verified');
}
async function receive(data,e){
 if(data.object!=='page')return;
 const rows=[];
 for(const entry of data.entry||[]){
 const page=String(entry.id);
 if(!pages.includes(page))continue;
 for(const {field,value:v} of entry.changes||[]){
 if(field!=='leadgen'||String(v?.page_id)!==page||!numeric(v.leadgen_id)||!numeric(v.form_id))continue;
 if(page===currentPage&&e.META_4152_READ_TOKEN){
   if(intakeRoutes(e).some(r=>r.form===String(v.form_id))||String(v.form_id)===e.META_LEAD_FORM_ID){await receipt4152(v,e);continue}
   if(!e['META_PAGE_TOKEN_'+page])continue;
 }
 const token=e['META_PAGE_TOKEN_'+page];
 if(!token)throw Error();
 const graph='https://graph.facebook.com/v24.0/';
 const lead=await request(graph+v.leadgen_id+'?fields=id,created_time,field_data,form_id,ad_id,campaign_id',token);
 if(String(lead.id)!==String(v.leadgen_id)||String(lead.form_id)!==String(v.form_id))throw Error();
 const adId=lead.ad_id||v.ad_id;
 if(!numeric(adId)||String(adId)==='0')continue;
 const ad=await request(graph+adId+'?fields=id,account_id,campaign_id',e.META_ADS_READ_TOKEN||(page===currentPage&&String(e.META_AD_ACCOUNT_ID||'').replace(/^act_/,'')===currentAccount?e.META_ADS_ACCESS_TOKEN:null)||token);
 if(!ad.account_id||String(ad.id)!==String(adId))throw Error();
 const account=String(ad.account_id);
 if(!accounts.includes(account)&&!(page===currentPage&&account===currentAccount))continue;
 const get=k=>String(lead.field_data?.find(f=>f.name===k)?.values?.[0]||'').trim().slice(0,120);
 const name=get('full_name')||[get('first_name'),get('last_name')].join(' ').trim();
 const phone=get('phone_number').replace(/\D/g,'').replace(/^(?:00)?9720?/,'0');
 if(!/\p{L}/u.test(name)||/test lead|dummy|placeholder|בדיקה|اختبار|^test$|^تجربة$/i.test(name)||!/^\d{8,15}$/.test(phone)||/^(\d)\1+$/.test(phone))continue;
 const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jerusalem'}).format(new Date(lead.created_time));
 rows.push(['meta-'+lead.id,date,name,phone,get('city'),String(ad.account_id),String(ad.campaign_id||lead.campaign_id||''),page,String(v.form_id)]);
 }}
 await save(rows,e);
}

export default async function handler(req,res){
 const e=process.env;
 res.setHeader('Cache-Control','no-store');
 const end=(code,msg='')=>{res.statusCode=code;res.end(msg)};
 if(req.method==='GET'){
 const q=new URL(req.url,'https://localhost').searchParams;
 const challenge=q.get('hub.challenge');
 if(q.get('hub.mode')!=='subscribe'||!eq(q.get('hub.verify_token'),e.META_VERIFY_TOKEN)||!numeric(challenge))return end(403);
 res.setHeader('Content-Type','text/plain');return end(200,challenge);
 }
 if(req.method!=='POST')return end(405);
 if(!e.META_APP_SECRET)return end(503);
 try{
 const chunks=[];let n=0;
 for await(const chunk of req){n+=chunk.length;if(n>1048576)return end(413);chunks.push(Buffer.from(chunk))}
 const raw=Buffer.concat(chunks);
 const signature='sha256='+createHmac('sha256',e.META_APP_SECRET).update(raw).digest('hex');
 if(!eq(req.headers['x-hub-signature-256'],signature))return end(403);
 await receive(JSON.parse(raw.toString('utf8')),e);
 return end(200,'EVENT_RECEIVED');
 }catch{return end(503)}
}
