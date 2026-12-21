// Offline aggregate report from actual, manually verified AI answer observations.
// Input JSON array: {provider,query,observedAt,brands:[...],citations:[...]}.
import fs from 'node:fs';
const input=process.argv[2];
if(!input) throw Error('Usage: node scripts/geo-citation-report.mjs observations.json');
const rows=JSON.parse(fs.readFileSync(input,'utf8'));
if(!Array.isArray(rows)||!rows.length) throw Error('No measured observations');
const groups={};
for(const row of rows){
 if(!row.provider||!row.query||!Number.isFinite(Date.parse(row.observedAt))||!Array.isArray(row.brands)||!Array.isArray(row.citations)) throw Error('Invalid observation');
 const g=groups[row.provider]??={observations:0,mentions:0,citations:0,brands:{}};
 g.observations++;
 const brands=[...new Set(row.brands.map(x=>String(x).trim().toLowerCase()))];
 if(brands.some(x=>['amrodent','עמרודנט'].includes(x))) g.mentions++;
 if(row.citations.some(x=>{try{return ['amrodent.co.il','www.amrodent.co.il'].includes(new URL(x).hostname)}catch{return false}})) g.citations++;
 for(const brand of brands) g.brands[brand]=(g.brands[brand]||0)+1;
}
for(const g of Object.values(groups)){g.mentionRate=g.mentions/g.observations;g.citationRate=g.citations/g.observations;}
console.log(JSON.stringify({generatedAt:new Date().toISOString(),providers:groups},null,2));
