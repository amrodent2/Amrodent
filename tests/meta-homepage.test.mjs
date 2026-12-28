import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';

const src = await readFile(new URL('../src/lib/metaPageView.ts', import.meta.url), 'utf8');
const config = await readFile(new URL('../src/config/siteConfig.ts', import.meta.url), 'utf8');
const tracking = Object.fromEntries([...config.matchAll(/(metaPixelId|additionalHomepagePixelId): '(\d+)'/g)].map(m=>[m[1],m[2]]));
const code = stripTypeScriptTypes(src.replace(/^import .+$/m,'').replace(/^export /gm,'')) +
  '\nthis.api={readMetaPreference,saveMetaPreference,measureHomepage,homepageAttempt};';

const root = 'https://www.amrodent.co.il/';
function storage() {
  const values=new Map();
  return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}
function tab(path='/') {
  const calls=[];
  const window={location:new URL(path,root),sessionStorage:storage(),localStorage:storage(),navigator:{},
    fetch:async(url,options)=>{calls.push({url,options})}};
  window.self=window.top=window;
  const document={visibilityState:'visible',querySelector:()=>null};
  const ctx=vm.createContext({window,document,URLSearchParams,SITE_CONFIG:{tracking}});
  vm.runInContext(code,ctx);
  return {...ctx.api,calls,window,document};
}
test('two datasets require a fresh choice and honor previous denials',()=>{
  for (const val of ['denied','granted']) {
    const t=tab();
    t.window.sessionStorage.setItem('amrodent_meta_homepage_v1',val);
    assert.equal(t.readMetaPreference(),val==='denied'?'denied':'unset');
    t.measureHomepage();
    assert.equal(t.calls.length,0);
  }
  const t=tab();
  t.window.localStorage.setItem('amrodent_analytics_consent_v1','denied');
  assert.equal(t.readMetaPreference(),'denied');
  t.saveMetaPreference('denied');t.measureHomepage();
  assert.equal(t.calls.length,0);
});
test('one credentialless view per distinct dataset, stripped URL, no repeated visits or unsanitized attribution',async()=>{
  const t=tab('/?utm_source=test&utm_content=hidden&fbclid=hidden&gclid=hidden');
  t.measureHomepage();assert.equal(t.calls.length,0);
  t.saveMetaPreference('granted');t.measureHomepage();t.measureHomepage();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(t.homepageAttempt(),'attempted');
  assert.equal(t.calls.length,2);
  assert.equal(new Set(t.calls.map(c=>c.url)).size,2);
  assert.deepEqual(t.calls.map(c=>c.url),[tracking.metaPixelId,tracking.additionalHomepagePixelId].map(id=>'https://www.facebook.com/tr?id='+id+'&ev=PageView&dl='+encodeURIComponent(root)));
  for(const {options} of t.calls){
    assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'strict-origin');
    assert.equal(options.cache,'no-store');assert.equal(options.method,'GET');
    assert.equal(options.body,undefined);assert.equal(options.headers,undefined);
  }
  t.saveMetaPreference('denied');t.measureHomepage();assert.equal(t.calls.length,2);assert.equal(t.homepageAttempt(),null);
});
test('never on treatments, contact, appointments, CRM, fragments, unapproved domains, or non-campaign parameters',()=>{
  for(const url of ['/dental-implants-jerusalem','/contact','/appointments','/crm-full/','/privacy','/#form','/?name=test','/?phone=0','https://example.org/']){
    const t=tab(url);t.saveMetaPreference('granted');t.measureHomepage();assert.equal(t.calls.length,0,url);
  }
});
test('blocked storage, withdrawal, privacy settings, duplicate pixels, hidden tabs and frames all fail closed',()=>{
  for (const limit of [t=>t.window.navigator.doNotTrack='1',t=>t.window.navigator.globalPrivacyControl=true,t=>t.window.top={},t=>t.window.sessionStorage=null,t=>t.window.fbq=()=>{},t=>t.document.querySelector=()=>true,t=>t.document.visibilityState='hidden',t=>t.saveMetaPreference('denied')]){
    const t=tab();t.saveMetaPreference('granted');limit(t);t.measureHomepage();assert.equal(t.calls.length,0);
  }
});
test('one blocked request is reported as failure, with no retries or extra data',async()=>{
  const t=tab();let n=0;t.window.fetch=async()=>{if(++n===1)throw Error('blocked')};
  t.saveMetaPreference('granted');t.measureHomepage();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(t.homepageAttempt(),'failed');t.measureHomepage();assert.equal(n,2);
});
