// Owner session, origin and host checks are performed by the existing CRM route.
// Read campaigns from the configured account; only the server-owned allowlist permits pause. No lead fields,
// arbitrary Graph paths, activation, publication or budget operations are exposed.
const id = x => typeof x === 'string' && /^[1-9]\d{4,23}$/.test(x);
const NO_STORE = {redirect:'error', cache:'no-store'};
function config(){
  const account = String(process.env.META_AD_ACCOUNT_ID || '').trim().replace(/^act_/,'');
  const writeToken = String(process.env.META_ADS_ACCESS_TOKEN || '').trim();
  const token = String(process.env.META_4152_READ_TOKEN || '').trim() || writeToken;
  const allowed = new Set(String(process.env.META_MANAGED_CAMPAIGN_IDS || '').split(',').map(x=>x.trim()).filter(id));
  return {account:account==='2192206848014152'?account:'',token,writeToken,allowed};
}
function failure(status,error){ return {status,data:{error}}; }
function success(data){ return {status:200,data}; }
const maskName = v=>String(v||'').replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,180);
async function graph(cfg, path, fields, pause=false, after=''){
  const endpoint = new URL('https://graph.facebook.com/v25.0/'+path);
  const opts = {...NO_STORE, headers:{Authorization:'Bearer '+(pause?cfg.writeToken:cfg.token)},signal:AbortSignal.timeout(7500)};
  if(pause){
    opts.method='POST';
    opts.body=new URLSearchParams({status:'PAUSED'});
  }else{
    endpoint.searchParams.set('fields',fields);
    if(path.endsWith('/campaigns')){endpoint.searchParams.set('limit','100');if(after)endpoint.searchParams.set('after',after);}
  }
  const r = await fetch(endpoint,opts);
  const value = await r.json();
  if(!r.ok || !value || value.error) throw Error('Meta request failed');
  return value;
}
async function accountInfo(cfg){
  const a = await graph(cfg,'act_'+cfg.account,'id,account_id,name,currency,account_status');
  if(a.id!=='act_'+cfg.account || a.account_id!==cfg.account || a.currency!=='ILS') throw Error('Account mismatch');
  return {accountId:cfg.account,name:maskName(a.name),currency:a.currency,active:a.account_status===1};
}
const campaignFields='id,account_id,name,status,effective_status,objective,daily_budget,lifetime_budget';
function view(cfg,row){
  if(!id(row?.id) || row.account_id!==cfg.account)return null;
  const ils = x => /^\d+$/.test(x||'') ? Number(x)/100 : null;
  return {dailyBudgetILS:ils(row.daily_budget),lifetimeBudgetILS:ils(row.lifetime_budget),id:row.id,name:maskName(row.name),status:maskName(row.status),delivery:maskName(row.effective_status),objective:maskName(row.objective),canPause:!!cfg.writeToken && cfg.allowed.has(row.id)};
}
export async function metaAds(action,req){
  const cfg=config();
  const configured=Boolean(cfg.account && cfg.token);
  if(action==='full-meta-status' && req.method==='GET')
    return success({configured,accountId:cfg.account,managedCount:cfg.allowed.size,canCreate:false,canActivate:false,canPause:configured && !!cfg.writeToken && cfg.allowed.size>0});
  if(req.method!=='POST' || !/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))
    return failure(405,'OWNER_POST_REQUIRED');
  if(!['full-meta-test','full-meta-campaigns','full-meta-pause'].includes(action))return failure(404,'UNKNOWN_ACTION');
  if(!configured)return failure(503,'META_AUTH_REQUIRED');
  let b=req.body;
  try{if(typeof b==='string')b=JSON.parse(b)}catch{return failure(400,'INVALID_REQUEST')}
  if(!b||typeof b!=='object'||Array.isArray(b))return failure(400,'INVALID_REQUEST');
  const isPause=action==='full-meta-pause';
  if(isPause){
    if(!cfg.writeToken)return failure(403,'WRITE_AUTH_REQUIRED');
    if(Object.keys(b).sort().join(',')!=='campaignId,confirm' || b.confirm!==true || !id(b.campaignId) || !cfg.allowed.has(b.campaignId))
      return failure(403,'CAMPAIGN_NOT_AUTHORIZED');
  }else if(Object.keys(b).length!==0)return failure(400,'INVALID_REQUEST');
  try{
    const account=await accountInfo(cfg);
    if(action==='full-meta-test')return success(account);
    if(action==='full-meta-campaigns'){
      const rows=new Map();let after='',partial=false;
      for(let page=0;page<5;page++){
       const result=await graph(cfg,'act_'+cfg.account+'/campaigns',campaignFields,false,after);
       if(!Array.isArray(result.data))throw Error('Invalid response');
       for(const x of result.data){const v=view(cfg,x);if(v)rows.set(v.id,v)}
       partial=Boolean(result.paging?.next);
       const next=result.paging?.cursors?.after;
       if(!partial||typeof next!=='string'||next===after||next.length>4096)break;
       after=next;
      }
      return success({...account,campaigns:[...rows.values()],partial});
    }
    const getCampaign=async()=>{
      const row=view(cfg,await graph(cfg,b.campaignId,campaignFields));
      if(!row||row.id!==b.campaignId)throw Error('Campaign mismatch');
      return row;
    };
    let campaign=await getCampaign();
    if(campaign.status==='PAUSED')return success({campaign,changed:false});
    if(!account.active||campaign.status!=='ACTIVE')return failure(409,'CAMPAIGN_NOT_ACTIVE');
    // Never retry writes. Confirm the new state independently.
    const result=await graph(cfg,b.campaignId,'',true);
    if(result.success!==true)return failure(502,'PAUSE_UNCONFIRMED');
    campaign=await getCampaign();
    if(campaign.status!=='PAUSED')return failure(502,'PAUSE_UNCONFIRMED');
    return success({campaign,changed:true});
  }catch{
    return failure(502,isPause?'PAUSE_UNCONFIRMED':'META_CHECK_FAILED');
  }
}
