import { chromium } from 'playwright';
const browser=await chromium.launch({headless:true});
try {
 const origin='https://www.amrodent.co.il';
 const response=await fetch(origin+'/sitemap.xml');
 if(!response.ok) throw Error('Sitemap unavailable');
 const urls=[...new Set([... (await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))];
 if(!urls.length) throw Error('Empty sitemap');
 for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
 const context=await browser.newContext({viewport});
 for(const url of urls){
 const u=new URL(url);
 if(u.origin!==origin||/^\/(crm[^/]*|api|staff)(\/|$)/i.test(u.pathname)) throw Error('Unexpected public URL '+url);
 const page=await context.newPage();
 const res=await page.goto(url,{waitUntil:'domcontentloaded'});
 if(!res?.ok()) throw Error('HTTP failure '+url);
 await page.locator('h1').first().waitFor({state:'visible'});
 const canonical=await page.locator('link[rel=canonical]').getAttribute('href');
 if(canonical!==url) throw Error('Canonical mismatch '+url);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
 if(overflow) throw Error('Horizontal overflow '+url);
 await page.close();
 }
 await context.close();
 }
 console.log('Public browser checks passed');
} finally {await browser.close();}
