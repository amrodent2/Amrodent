// Read only ad identifiers for this visit. No cookie, click identifier, referrer
// or visitor data is needed. A shared result always links to the generic page.
const metaSources = new Set(['fb','ig','facebook','instagram','msg','messenger','an','audience_network','th','threads','meta']);
export function smileVisit(pathname, search) {
  const q = new URLSearchParams(search);
  const sourcePage = /^\/smile\/maya\/?$/.test(pathname) ? '/smile/maya' : '/smile/';
  const src = (q.get('utm_source') || '').trim().toLowerCase();
  if (src==='share') return {sourcePage:'/smile/',utm:{utm_source:'share',utm_medium:'social',utm_campaign:'smile_jerusalem_share'}};
  const source = metaSources.has(src)||src==='story' ? src : 'direct';
  const utm = {utm_source:source,utm_medium:'social',utm_campaign:'smile_jerusalem_'+source};
  if (sourcePage==='/smile/maya' || (q.get('utm_medium')||'').toLowerCase()==='paid_social') {
    utm.utm_source=metaSources.has(source)?source:'meta';
    utm.utm_medium='paid_social';
    // The ad is the only usable identifier if the parent placeholders are absent.
    const entries=[['utm_campaign','campaign_id'],['utm_term','adset_id'],['utm_content','ad_id']];
    for(const [key,alias] of entries){
      const value=q.get(key)||q.get(alias);
      if(/^[1-9]\d{10,21}$/.test(value))utm[key]=value;
    }
  }
  return {sourcePage,utm};
}
