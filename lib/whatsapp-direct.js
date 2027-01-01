// Owner-only WhatsApp Cloud API. No registration, migration, history, automatic
// messaging, or alternate provider. Only a verified dual-use number can send.
import {createHmac,timingSafeEqual} from 'node:crypto';

const result=(status,data)=>({status,data});
const fail=(status,error)=>result(status,{error});
const ok=data=>result(200,data);
const id=v=>typeof v==='string'&&/^[1-9]\d{5,23}$/.test(v);
const digits=v=>String(v||'').replace(/\D/g,'');
const exact=(body,fields)=>body&&typeof body==='object'&&!Array.isArray(body)&&
 Object.keys(body).length===fields.length&&fields.every(k=>Object.hasOwn(body,k));
const mac=(key,parts)=>createHmac('sha256',key).update(JSON.stringify(parts)).digest('base64url');
const ttl=120000;
function settings(env){
 const waba=env.WHATSAPP_WABA_ID, phone=env.WHATSAPP_PHONE_NUMBER_ID,
  sender=(env.WHATSAPP_BUSINESS_PHONE||'').replace(/^\+/,''), token=env.WHATSAPP_ACCESS_TOKEN?.trim(),
  app=env.WHATSAPP_APP_ID, name=env.WHATSAPP_TEMPLATE_NAME, language=env.WHATSAPP_TEMPLATE_LANGUAGE;
 const configured=!!(id(waba)&&id(phone)&&token&&/^9725\d{8}$/.test(sender)&&sender.endsWith('2004'));
 return {waba,phone,sender,token,app,name,language,configured,enabled:env.WHATSAPP_ENABLE_SEND==='true'};
}
function recipient(raw){
 const v=String(raw??'').trim();
 if(!/^\+?[\d ().-]{8,25}$/.test(v))return '';
 const n=digits(v).replace(/^00/,'');
 if(/^05\d{8}$/.test(n)&&!v.startsWith('+')&&!v.startsWith('00'))return '972'+n.slice(1);
 return /^(972|970)5\d{8}$/.test(n)?n:'';
}
async function graph(c,path,params,request,body){
 const url=new URL('https://graph.facebook.com/v27.0/'+path);
 if(params)url.search=new URLSearchParams(params);
 const r=await request(url,{method:body?'POST':'GET',cache:'no-store',redirect:'error',
  headers:{Authorization:'Bearer '+c.token,...(body?{'Content-Type':'application/json'}:{})},
  ...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(7000)});
 if(!r.ok)throw Error('WHATSAPP_UNAVAILABLE');
 const data=await r.json();
 if(!data||data.error)throw Error('WHATSAPP_UNAVAILABLE');
 return data;
}
async function verify(c,request){
 const state={verified:false,coexistence:false,connected:false,sendEnabled:false};
 const [account,number]=await Promise.all([
  graph(c,c.waba+'/phone_numbers',{fields:'id,display_phone_number',limit:'100'},request),
  graph(c,c.phone,{fields:'id,display_phone_number,is_on_biz_app,platform_type,status'},request)
 ]);
 if(number.id!==c.phone||digits(number.display_phone_number)!==c.sender||
   !Array.isArray(account.data)||account.data.filter(x=>x.id===c.phone&&digits(x.display_phone_number)===c.sender).length!==1)
   return {...state,reason:'NUMBER_MISMATCH'};
 state.phoneSuffix=c.sender.slice(-4);
 state.coexistence=number.is_on_biz_app===true&&number.platform_type==='CLOUD_API';
 if(!state.coexistence)return {...state,reason:'COEXISTENCE_REQUIRED'};
 state.connected=number.status==='CONNECTED';
 if(!state.connected)return {...state,reason:'OFFLINE'};
 state.verified=true;
 if(!id(c.app))return {...state,reason:'APP_REQUIRED'};
 const apps=await graph(c,c.waba+'/subscribed_apps',{limit:'100'},request);
 if(!apps.data?.some(x=>x?.whatsapp_business_api_data?.id===c.app))return {...state,reason:'APP_REQUIRED'};
 if(!c.enabled)return {...state,reason:'SENDING_DISABLED'};
 if(!c.name||!c.language||!/^[a-z0-9_]{1,512}$/.test(c.name)||!/^[a-z]{2,3}(?:_[A-Z]{2})?$/.test(c.language))
  return {...state,reason:'TEMPLATE_REQUIRED'};
 const list=await graph(c,c.waba+'/message_templates',{name:c.name,fields:'id,name,language,status,category,components',limit:'100'},request);
 const templates=list.data?.filter(t=>t.name===c.name&&t.language===c.language);
 const t=templates?.[0],part=t?.components?.[0],text=part?.text;
 if(templates?.length!==1||list.paging?.next||!id(t?.id)||t.status!=='APPROVED'||t.category!=='UTILITY'||
    !Array.isArray(t.components)||t.components.length!==1||part?.type!=='BODY'||typeof text!=='string'||
    !text.trim()||text.length>1024||/[{}]|[\x00-\x08\x0b-\x1f\u202a-\u202e\u2066-\u2069]/.test(text))
    return {...state,reason:'TEMPLATE_REQUIRED'};
 return {...state,sendEnabled:true,reason:'READY',template:{id:t.id,name:t.name,language:t.language,category:t.category,body:text}};
}
export async function whatsapp(action,req,ctx){
 const c=settings(ctx.env||process.env);
 if(action==='full-whatsapp-status'&&req.method==='GET')
  return ok({configured:c.configured,sendEnabled:false});
 const test=action==='full-whatsapp-test',prep=action==='full-whatsapp-prepare',send=action==='full-whatsapp-send-template';
 if(!test&&!prep&&!send)return fail(404,'UNKNOWN_ACTION');
 if(req.method!=='POST'||!/^application\/json(?:\s*;|$)/i.test(req.headers?.['content-type']||''))
  return fail(405,'OWNER_POST_REQUIRED');
 let b=req.body;
 try{if(typeof b==='string')b=JSON.parse(b)}catch{return fail(400,'INVALID_REQUEST')}
 const fields=test?[]:['leadId','revision',...(send?['ticket','optIn','confirm']:[])];
 if(!exact(b,fields)||(!test&&(typeof b.leadId!=='string'||!b.leadId||b.leadId.length>200||
    typeof b.revision!=='string'||!/^(?:0|r[a-f0-9]{32})$/.test(b.revision))))return fail(400,'INVALID_REQUEST');
 if(send&&(b.confirm!==true||b.optIn!==true||typeof b.ticket!=='string'||!/^\d{13}\.[\w-]{43}$/.test(b.ticket)))
  return fail(400,'CONFIRMATION_REQUIRED');
 if(!c.configured)return fail(503,'NOT_CONFIGURED');
 const request=ctx.request||fetch;
 let verified;
 try{verified=await verify(c,request)}catch{return fail(502,'VERIFICATION_UNAVAILABLE')}
 if(test)return ok(verified);
 if(!verified.sendEnabled)return fail(409,verified.reason);
 const current=await ctx.latest();
 if(current.revision!==b.revision)return fail(409,'RELOAD_CONTACT');
 const matches=current.leads.filter(x=>x.id===b.leadId),lead=matches[0];
 if(matches.length!==1||lead.doNotContact||lead.optOut||lead.whatsappOptOut||lead.status==='closed')
  return fail(409,'CONTACT_BLOCKED');
 const to=recipient(lead.phone);
 if(!to||to===c.sender||current.leads.filter(x=>recipient(x.phone)===to).length!==1)
  return fail(409,'CHECK_NUMBER');
 const template=verified.template,now=Date.now();
 const expiry=prep?now+ttl:Number(b.ticket.slice(0,13));
 const signature=mac(ctx.key,['amrodent-wa-v1',c.app,c.waba,c.phone,c.sender,b.leadId,b.revision,to,template,expiry]);
 if(prep)return ok({ticket:expiry+'.'+signature,phoneSuffix:to.slice(-4),recipient:to,template});
 if(expiry<=now||expiry>now+ttl||!timingSafeEqual(Buffer.from(signature),Buffer.from(b.ticket.slice(14))))
  return fail(409,'RELOAD_PREVIEW');
 // Reserve a unique send in the private clinic store before contacting Meta.
 // Network uncertainty never authorizes an automatic retry.
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jerusalem'}).format(new Date(now));
 const key=mac(ctx.key,['wa-send-once',c.phone,to,template.name,day]);
 if(!await ctx.reserve(key,mac(ctx.key,['wa-ticket',b.ticket])))return fail(409,'ALREADY_RESERVED');
 if(Date.now()>=expiry)return fail(409,'RELOAD_PREVIEW');
 try{
  const response=await graph(c,c.phone+'/messages',null,request,{
   messaging_product:'whatsapp',recipient_type:'individual',to,type:'template',
   template:{name:template.name,language:{code:template.language}}
  });
  const m=response.messages?.[0];
  if(response.messaging_product==='whatsapp'&&response.messages?.length===1&&typeof m?.id==='string'&&
     m.id.startsWith('wamid.')&&m.message_status==='accepted')return ok({accepted:true});
 }catch{ /* Never expose remote responses or repeat an uncertain send. */ }
 return fail(502,'DELIVERY_UNCONFIRMED');
}

// Dedicated private append-only receipts contain opaque digests, no phone/contact/message.
// Writers claim rows via append; only the first matching row is allowed to proceed.
export async function reserveWhatsApp(dayKey,ticketKey,{list,create,append,read}){
 const title='WA Send Guards';
 if(!(await list()).some(x=>x.title===title)){
  try{await create(title)}catch{if(!(await list()).some(x=>x.title===title))return false}
 }
 const result=await append(title,[[dayKey,ticketKey]]);
 const n=Number(result?.updates?.updatedRange?.match(/!A(\d+):B\1$/)?.[1]);
 if(!Number.isSafeInteger(n)||n<1||n>30000||result.updates.updatedRows!==1||result.updates.updatedCells!==2)return false;
 const rows=(await read(title,n)).values;
 return rows?.length===n&&rows[n-1]?.[0]===dayKey&&rows[n-1]?.[1]===ticketKey&&
  !rows.slice(0,-1).some(r=>r[0]===dayKey||r[1]===ticketKey);
}
