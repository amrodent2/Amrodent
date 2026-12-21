// Run only after successful production deployment: node scripts/indexnow.mjs
const origin = 'https://www.amrodent.co.il';
const key = 'a8d7e3c92f614b0d9c5e27f84a136b02';
const keyLocation = origin + '/' + key + '.txt';
const verification = await fetch(keyLocation);
if (!verification.ok || (await verification.text()).trim() !== key) throw new Error('Production IndexNow key not ready');
const sitemap = await fetch(origin + '/sitemap.xml');
if (!sitemap.ok) throw new Error('Sitemap unavailable');
const xml = await sitemap.text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).filter(u => {const p = new URL(u); return p.origin === origin && !/^\/(crm[^/]*|api|staff)(\/|$)/i.test(p.pathname);});
if (!urls.length) throw new Error('No public URLs');
const response = await fetch('https://api.indexnow.org/indexnow', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({host:new URL(origin).host,key,keyLocation,urlList:[...new Set(urls)]})});
if (![200,202].includes(response.status)) throw new Error('IndexNow HTTP '+response.status);
console.log('IndexNow accepted submission: '+response.status+'; URLs: '+urls.length);
