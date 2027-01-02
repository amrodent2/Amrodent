import {guideSchema, videoGuides} from "../src/data/videoGuides";
import fs from 'node:fs';
import path from 'node:path';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {EnglishPage} from './english-page.tsx';
import {EN_PAGES,enGroups,enSources,visual} from '../src/data/english';
import {languageUrls,englishPath} from '../src/data/languages';
import {PRIMARY_TREATMENT_SLUGS,clinicDirectoryProfiles} from '../src/data/allPages';
import {SITE_CONFIG as c} from '../src/config/siteConfig';

export const EN_DATE='2027-01-01';
const base=c.siteUrl;
const safe=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function langTags(slug){
  return Object.entries(languageUrls(slug)).map(([code,url])=>'<link rel="alternate" hreflang="'+code+'" href="'+safe(url)+'" />').join('\n  ');
}
function structured(p){
  const url=languageUrls(p.slug).en;
  const clinic={'@id':base+'/#clinic'};
  const doctor={'@id':base+'/#dr-amro'};
  const web={'@id':base+'/#website'};
  const id=url+'#webpage';
  const page={
    '@type':p.schemaType,'@id':id,url,inLanguage:'en',name:p.title,description:p.metaDescription,
    dateModified:videoGuides[p.slug] ? '2027-01-02' : EN_DATE,image:base+visual(p)[0],isPartOf:web,publisher:clinic,
    about:p.slug==='/about-dr-amro'?doctor:clinic,
    translationOfWork:{'@id':languageUrls(p.slug).he+'#webpage'},
  };
  const sources=enSources(p.slug);
  if(sources.length) page.citation=sources.map(([,link])=>link);
  const graph=[{
    '@type':'Dentist',...clinic,name:'AmroDent',alternateName:'AmroDent Dental Clinic, Jerusalem',
    url:base+'/en',telephone:c.phoneHref.slice(4),image:base+'/media/images/clinic-12.jpg',
    logo:base+'/media/brand/amrodent-logo-official.png',
    address:{'@type':'PostalAddress',streetAddress:'43 Emek Refaim Street, Entrance B, Floor 2',addressLocality:'Jerusalem',addressCountry:'IL'},
    hasMap:c.googleMapsUrl,areaServed:{'@type':'City',name:'Jerusalem'},
    sameAs:[...new Set([...c.profiles.filter(x=>x.verified&&x.url&&x.key!=='waze').map(x=>x.url),...clinicDirectoryProfiles])],
    openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Sunday','Monday','Wednesday','Thursday'].map(d=>'https://schema.org/'+d),opens:'09:00',closes:'17:00'}]
  },{
    '@type':'Person',...doctor,name:c.doctorNameEn,jobTitle:'Dentist',worksFor:clinic,
    url:base+'/en/about-dr-amro',sameAs:[c.idaProfileUrl],
    identifier:{'@type':'PropertyValue',propertyID:'Israeli dental license',value:c.dentalLicense}
  },{'@type':'WebSite',...web,name:'AmroDent',url:base+'/',inLanguage:['he-IL','en'],publisher:clinic},page];
  graph.push(...guideSchema(p.slug, base, url, true));
  if(p.slug==='/')page.mainEntity=clinic;
  if(p.slug==='/about-dr-amro')page.mainEntity=doctor;
  if(p.slug!=='/'){
    page.breadcrumb={'@id':url+'#breadcrumb'};
    graph.push({'@type':'BreadcrumbList',...page.breadcrumb,itemListElement:[
      {'@type':'ListItem',position:1,name:'Home',item:base+'/en'},
      {'@type':'ListItem',position:2,name:p.navLabel,item:url}
    ]});
  }
  if(PRIMARY_TREATMENT_SLUGS.includes(p.slug)){
    page.mainEntity={'@id':url+'#service'};
    graph.push({'@type':'Service',...page.mainEntity,name:p.h1,serviceType:p.navLabel,description:p.metaDescription,
      provider:clinic,url,mainEntityOfPage:{'@id':id},areaServed:{'@type':'City',name:'Jerusalem'}});
  }
  if(p.slug==='/articles')page.mainEntity={'@type':'ItemList',itemListElement:enGroups.flatMap(g=>g.pages)
    .map((q,i)=>({'@type':'ListItem',position:i+1,name:q.navLabel,url:languageUrls(q.slug).en}))};
  if(p.faqs.length){
    const questions=p.faqs.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}}));
    if(p.schemaType==='FAQPage')page.mainEntity=questions;
    else {
      page.hasPart={'@id':url+'#faq'};
      graph.push({'@type':'FAQPage',...page.hasPart,isPartOf:{'@id':id},inLanguage:'en',mainEntity:questions});
    }
  }
  return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c');
}
function htmlFor(p,assets){
  const title=safe(p.title),description=safe(p.metaDescription),url=safe(languageUrls(p.slug).en);
  const [image,alt]=visual(p);
  const body=renderToString(createElement(EnglishPage,{page:p}));
  return [
    '<!doctype html><html lang="en" dir="ltr"><head>',
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<title>'+title+'</title>',
    '<meta name="description" content="'+description+'">',
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">',
    '<meta name="theme-color" content="#161412">',
    '<link rel="icon" href="/media/amrodent-logo.png?v=2">',
    '<link rel="apple-touch-icon" href="/media/amrodent-logo.png?v=2">',
    '<link rel="canonical" href="'+url+'" />',langTags(p.slug),
    ...Object.entries({'og:site_name':'AmroDent','og:type':'website','og:locale':'en_US','og:locale:alternate':'he_IL',
      'og:url':url,'og:title':title,'og:description':description,'og:image':safe(base+image),'og:image:alt':safe(alt)})
      .map(([key,val])=>'<meta property="'+key+'" content="'+val+'">'),
    ...Object.entries({card:'summary_large_image',title,description,image:safe(base+image),'image:alt':safe(alt)})
      .map(([key,val])=>'<meta name="twitter:'+key+'" content="'+val+'">'),
    assets,
    '<script id="amrodent-json-ld" type="application/ld+json">'+structured(p)+'</script>',
    '</head><body class="bg-[#F5F0E8] text-[#161412] antialiased selection:bg-[#A6532F]/20 selection:text-[#161412]">',
    '<a href="#main-content" class="skip-to-content">Skip to main content</a>',
    '<div id="root">'+body+'</div></body></html>'
  ].join('\n');
}
export async function publishEnglish(dist,baseHtml,homeHtml=baseHtml){
  // Reuse the Vite entry, visual styles and typography. Per-language metadata stays local.
  const styles=(baseHtml.match(/<link\b[^>]*>/gi)||[]).filter(tag=>
    /href="\/assets\/[^"]+\.css"/.test(tag)||/rel="modulepreload"/.test(tag)||
    /rel="preconnect".*fonts\./.test(tag)||(/fonts\.googleapis\.com\/css/.test(tag)&&/media="print"/.test(tag)));
  const client=baseHtml.match(/<script\b[^>]*src="\/assets\/[^"]+\.js"[^>]*><\/script>/i)?.[0];
  if(!client || !styles.some(x=>x.includes('.css"')))throw Error('Shared site assets missing from Vite output');
  const assets=[...styles,client].join('\n');
  const inlineStyle=homeHtml.match(/<style data-site-css>[\s\S]*?<\/style>/)?.[0];
  const homeAssets=inlineStyle ? assets.replace(/<link\b[^>]*href="\/assets\/[^"]+\.css"[^>]*>/,()=>inlineStyle) : assets;
  const titles=new Set(), descriptions=new Set(),headings=new Set();
  const paths=new Set(EN_PAGES.map(p=>englishPath(p.slug)));
  if(enGroups.flatMap(group=>group.pages).length!==new Set(enGroups.flatMap(group=>group.pages.map(p=>p.slug))).size)
    throw Error('Duplicate English guide link');
  let questions=0;
  const localAssets=new Set();
  for(const p of EN_PAGES){
    const slug=englishPath(p.slug);
    const html=htmlFor(p,p.slug==='/' ? homeAssets : assets);
    const hebrew=fs.readFileSync(path.join(dist,p.slug.slice(1),'index.html'),'utf8');
    if(!hebrew.includes(langTags(p.slug))||!hebrew.includes('href="'+slug+'"')||
       !html.includes('href="'+p.slug+'"')||!html.includes(langTags(p.slug)))throw Error('Unpaired language link '+slug);
    if(!p.h1||!p.title||!p.metaDescription||!p.lead||!p.overviewParagraphs.length||
       headings.has(p.h1)||titles.has(p.title)||descriptions.has(p.metaDescription))throw Error('Missing or duplicate English copy '+slug);
    if((html.match(/<h1[ >]/g)||[]).length!==1||!html.includes('rel="canonical" href="'+base+slug+'"')||
       (p.slug!=='/privacy' && (!html.includes('<form')||!html.includes('id="appointment-section"'))))throw Error('Incomplete English markup '+slug);
    for(const [,href] of html.matchAll(/href="(\/en(?:\/[^"#?]*)?)"/g)){
      if(!paths.has(href))throw Error('Unknown English link '+href);
    }
    for(const [,src] of html.matchAll(/(?:src|poster|href)="(\/(?:media|assets)\/[^"?]+)/g))localAssets.add(src);
    for(const [,source] of enSources(p.slug))if(!html.includes('href="'+safe(source)+'"'))throw Error('Reference missing '+source);
    headings.add(p.h1);titles.add(p.title);descriptions.add(p.metaDescription);questions+=p.faqs.length;
    fs.mkdirSync(path.join(dist,slug.slice(1)),{recursive:true});
    fs.writeFileSync(path.join(dist,slug.slice(1),'index.html'),html);
  }
  for(const src of localAssets)if(!fs.existsSync(path.join(dist,src))||!fs.statSync(path.join(dist,src)).size)throw Error('Missing English asset '+src);
  console.log('English SEO checks passed for',titles.size,'paired pages,',questions,'questions and',localAssets.size,'assets.');
}
