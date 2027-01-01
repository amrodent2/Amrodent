// Read-only intake scope. Never use these IDs to authorize ad management.
export const PAGE='1286826131174404', ACCOUNT='2192206848014152';
export function intakeRoutes(env){
 const routes=[];
 if(env.META_LEAD_PAGE_ID===PAGE && String(env.META_AD_ACCOUNT_ID||'').replace(/^act_/,'')===ACCOUNT){
  routes.push({key:'implants',form:'2988096548242623',campaign:'52566511248658'},
              {key:'aligners',form:'1238284678528172',campaign:'52566511249658'});
 }
 const form=env.META_LEAD_FORM_ID,campaign=env.META_LEAD_CAMPAIGN_ID;
 if([form,campaign].every(x=>typeof x==='string'&&/^[1-9]\d{4,23}$/.test(x)) &&
    (env.META_MANAGED_CAMPAIGN_IDS||'').split(',').map(x=>x.trim()).includes(campaign) &&
    !routes.some(r=>r.form===form&&r.campaign===campaign)){
  routes.push({key:'legacy',form,campaign});
 }
 return routes;
}
