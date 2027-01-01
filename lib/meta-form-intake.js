// Owner-only reads. No contact data is cached or logged.
import {intakeDay} from './lead-attribution.js';
import {intakeRoutes} from './meta-lead-routes.js';
const isId = x=>typeof x==='string' && /^[1-9]\d{4,23}$/.test(x);
async function readGraph(context,path,params,signal){
 const url=new URL('https://graph.facebook.com/v25.0/'+path);
 for(const [key,value] of Object.entries(params))url.searchParams.set(key,value);
 const r=await fetch(url,{headers:{Authorization:'Bearer '+context.token},redirect:'error',cache:'no-store',signal});
 if(!r.ok)throw Error('Meta access required');
 const result=await r.json();
 if(!result||result.error)throw Error('Meta form unavailable');
 return result;
}
export async function readMetaForm(){
 const page=process.env.META_LEAD_PAGE_ID, token=process.env.META_LEADS_PAGE_TOKEN?.trim();
 const routes=intakeRoutes(process.env);
 const failed=state=>({state,rows:[],forms:routes.map(r=>({key:r.key,state,count:0}))});
 if(!token||!isId(page)||!routes.length)return failed('not_configured');
 const signal=AbortSignal.timeout(6500);
 try{
  const me=await readGraph({token},'me',{fields:'id'},signal);
  if(me.id!==page)return failed('unavailable');
 }catch{return failed('unavailable')}
 const results=await Promise.all([...new Set(routes.map(r=>r.form))].map(async form=>{
  const campaigns=routes.filter(r=>r.form===form);
  const result=await readOne({form,page,token,campaigns},signal);
  return {...result,forms:campaigns.map(r=>({key:r.key,state:result.state,
   count:result.rows.filter(x=>x.campaign===r.campaign).length}))};
 }));
 const states=results.map(x=>x.state);
 return {state:states.every(s=>s==='connected')?'connected':states.every(s=>s==='unavailable')?'unavailable':'partial',
  rows:results.flatMap(x=>x.rows),forms:results.flatMap(x=>x.forms)};
}
async function readOne(ctx,signal){
 const rows=[],seen=new Set();
 try{
  const query={fields:'id,created_time,ad_id,adset_id,campaign_id,form_id,is_organic,field_data',limit:'100'};
  // Do not follow paging URLs. Keep the destination fixed for every request.
  for(let i=0;i<4;i++){
   const part=await readGraph(ctx,ctx.form+'/leads',query,signal);
   if(!Array.isArray(part.data))throw Error('Bad lead response');
   for(const row of part.data){
    if(!isId(row?.id)||seen.has(row.id)||row.form_id!==ctx.form||!ctx.campaigns.some(r=>r.campaign===row.campaign_id)||
      !isId(row.ad_id)||row.is_organic===true||!Array.isArray(row.field_data))continue;
    const get=key=>{
     const value=row.field_data.find(f=>f?.name===key)?.values?.[0];
     return typeof value==='string'?value.trim().replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,120):'';
    };
    const name=get('full_name')||get('שם_מלא')||get('שם מלא')||[get('first_name'),get('last_name')].filter(Boolean).join(' ');
    const raw=get('phone_number')||get('מספר_טלפון')||get('מספר טלפון');
    if(!/^[+0-9 ().-]{8,30}$/.test(raw)||!name||/^[=+@-]|test lead|dummy data|placeholder|sample|בדיקה|اختبار|^(?:test|טסט|تجربة)(?:\s|$)/i.test(name))continue;
    if(typeof row.created_time!=='string'||!Number.isFinite(Date.parse(row.created_time)))continue;
    seen.add(row.id);
    rows.push({id:row.id,created:row.created_time,name,raw,city:(get('city')||get('עיר')).slice(0,80),
     campaign:row.campaign_id,form:ctx.form,page:ctx.page,ad:row.ad_id,adSet:isId(row.adset_id)?row.adset_id:''});
   }
   if(!part.paging?.next)return {state:'connected',rows};
   const cursor=part.paging?.cursors?.after;
   if(typeof cursor!=='string'||!cursor||cursor.length>2048||cursor===query.after)break;
   query.after=cursor;
  }
  return {state:'partial',rows};
 }catch{return {state:rows.length?'partial':'unavailable',rows}}
}
export function mergeMetaForm(result,records,main,{phone,date,validName}){
 const contacts=new Set(records.map(x=>phone(x.phone)));
 const receipts=[['id','created time','full name','phone number','ad id','campaign id','adset id','is organic']];
 for(const r of result.rows){
  const p=phone(r.raw), day=intakeDay(r.created,date(r.created));
  if(!p||!day||!validName(r.name))continue;
  receipts.push([r.id,r.created,r.name,p,r.ad,r.campaign,r.adSet,'false']);
  if(contacts.has(p))continue;
  contacts.add(p);
  records.push({id:'meta-'+r.id,name:r.name,phone:p,area:r.city,source:'Meta',campaign:r.campaign,date:day,
   status:'new',owner:'',notes:'',appointment:'',next:'',metaPage:r.page,metaForm:r.form});
 }
 // Existing intakeReport deduplicates mirrored receipts by the native Meta lead ID.
 if(receipts.length>1)main.push({range:"'AmroDent | Direct Meta'!A:H",values:receipts});
}
