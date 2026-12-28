import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const raw=fs.readFileSync('public/crm-full/app.js','utf8');
const js=raw.slice(raw.indexOf('let campaignEdit=null'),raw.indexOf('function campaignBrief('));
const sandbox=()=>{
 const env={AbortController,console,esc:x=>String(x).replaceAll('<','&lt;'),tr:(ar,he)=>ar,hubAllowed:()=>true,navigator:{},document:{addEventListener(){}},campaigns:()=>[],page:()=>'',api:async()=>({configured:false,accountId:'987654321',managedCount:2})};
 vm.createContext(env);vm.runInContext(js,env);return env;
};
test('No undocumented activation controls, account-specific link, RTL-safe output',async()=>{
 const ctx=sandbox();
 await ctx.getMetaStatus();
 const out=ctx.campaignsPage();
 assert(out.includes('act=987654321'));
 assert(out.includes('بانتظار تفويض Meta'));
 assert(!out.includes('data-managed-pause'));
 vm.runInContext('metaStatus.canPause=true;metaVerified={active:true};metaRows=[{name:"<img>",id:"56789",status:"ACTIVE",delivery:"ACTIVE"}]',ctx);
 const active=ctx.campaignsPage();
 assert(active.includes('&lt;img>'));assert(!active.includes('<img>'));
 assert(active.includes('data-managed-pause="56789"'));
 ctx.resetManagedAds();
 assert(!ctx.campaignsPage().includes('56789'));
});
test('Browser tool is optional, reports no patient data and respects owner lock',async()=>{
 const ctx=sandbox();ctx.startManagedTools();
 let tool,signal;
 ctx.navigator.modelContext={registerTool(t,o){tool=t;signal=o.signal}};
 ctx.startManagedTools();
 assert.equal(tool.annotations.readOnlyHint,true);
 const result=await tool.execute({});
 assert.deepEqual(JSON.parse(result.content[0].text),{configured:false,managedCount:2});
 ctx.hubAllowed=()=>false;
 assert.equal((await tool.execute({})).isError,true);
 ctx.resetManagedAds();assert(signal.aborted);
});
