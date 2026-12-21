// Public website audit; no patient information or private CRM access.
const origin='https://www.amrodent.co.il';
const sitemap=await fetch(origin+'/sitemap.xml');
if(!sitemap.ok) throw Error('Sitemap unavailable');
const xml=await sitemap.text();
const urls=[...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))];
let failures=0;
for(const url of urls){
 const u=new URL(url);
 if(u.origin!==origin || /^\/(crm[^/]*|api|staff)(\/|$)/i.test(u.pathname)){failures++;continue;}
 try{
 const res=await fetch(url,{redirect:'follow'});
 const html=await res.text();
 const checks={http:res.ok,canonical:html.includes('rel="canonical" href="'+url+'"'),h1:/<h1[\s>]/i.test(html),schema:html.includes('application/ld+json'),indexable:!/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html)};
 if(Object.values(checks).some(v=>!v)) failures++;
 console.log(JSON.stringify({url,...checks}));
 }catch(e){failures++;console.error(url,String(e));}
}
if(!urls.length||failures) process.exitCode=1;
