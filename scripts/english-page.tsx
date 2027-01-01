import React from 'react';
import {SITE_CONFIG as c, PATIENT_GUIDES} from '../src/config/siteConfig';
import {CLINIC_GALLERY, CLINIC_VIDEOS, OFFICIAL_LOGO} from '../src/config/mediaManifest';
import {ResponsiveImage as Photo} from '../src/components/ResponsiveImage';
import {english, enGroups, enSources, visual} from '../src/data/english';
import {englishPath as en} from '../src/data/languages';
import type {SitePage} from '../src/data/types';

const hours = 'Sunday, Monday, Wednesday and Thursday, 9 AM to 5 PM (Jerusalem time)';
const call = '+972 2 651 0251';
const topics = ['/dental-implants-jerusalem','/full-mouth-rehabilitation-jerusalem','/clear-aligners','/articles','/about-dr-amro','/contact'];
const navNames = ['Implants','Restorative care','Clear aligners','All treatments','Dr. Amro','Contact'];
const guides = ['About AmroDent','Preparing for an implant','Blood tests before surgery','Recovery after oral surgery','Guided implant surgery','Materials for implant bridges','Preparing for deep sedation'];
const galleryCaptions = ['Reception','Treatment room','Consultation room','Waiting area','Digital planning station','Second treatment room','Consultation space','Inside the clinic','Dr. Amro with magnifying loupes'];
const firstSteps = [
  ['I’m missing one tooth','Compare an implant and a bridge','/single-tooth-implant'],
  ['I’m missing several teeth','Explore implant options','/dental-implants-jerusalem'],
  ['I need a full treatment plan','See what can be preserved','/full-mouth-rehabilitation-jerusalem'],
  ['I have an estimate','Review six costs to ask about','/dental-implant-prices']
];
const compare = [
  ['What holds the tooth in place?','A post placed in the jawbone supports the crown.','The teeth next to the gap support the bridge.'],
  ['What about the neighboring teeth?','Usually they do not have to be reshaped.','A traditional bridge generally needs the supporting teeth shaped for crowns.'],
  ['What affects timing?','Healing, bone preparation and the need for a temporary tooth.','The condition of the supporting teeth and the time to make and fit the bridge.'],
  ['How do I clean it?','Clean around the crown and along the gumline.','Clean under the replacement tooth and around the supporting teeth.']
];
const review = [
  ['Scans and planning','Which scans do I need, and what will the imaging center bill separately?'],
  ['Preparing the site','Will I need extractions, a bone graft or a sinus lift? How would these change the estimate?'],
  ['Implants and connectors','How many implants and connecting pieces does each jaw need?'],
  ['While I heal','Is a temporary tooth or bridge included? Who covers adjustments or repairs?'],
  ['Final teeth','Which teeth and materials are included? Does the estimate cover lab fees?'],
  ['Aftercare','Which follow-up appointments are included and what maintenance is billed separately?']
];
const treatments=['Dental implants','Restorative dentistry','Temporary teeth after implant surgery','All-on-4 or All-on-6','Single-tooth implant','Bone graft or sinus lift','Sedation or dental anxiety','Crowns or veneers','Clear aligners','Root canal or wisdom tooth','Urgent dental care','General consultation'];
const treatmentRoutes=[['/dental-implants-jerusalem','/computer-guided-implants','/implants-low-bone','/dental-implant-prices'],['/full-mouth-rehabilitation-jerusalem'],['/same-day-implants'],['/all-on-4','/all-on-6'],['/single-tooth-implant'],['/bone-grafting','/open-sinus-lift','/closed-sinus-lift'],['/deep-sedation','/dental-anxiety'],['/dental-veneers','/zirconia-crowns'],['/clear-aligners'],['/root-canal-treatment','/wisdom-tooth-extraction'],['/emergency-dentist-jerusalem']];
const callback=[['0','Morning, 9 AM to noon'],['1','Noon to 4 PM'],['3','Any time during office hours']];

function Brand(){
  return <a className="brand" href="/en" aria-label="AmroDent home">
    <Photo src={OFFICIAL_LOGO.markPngSrc} sizes="44px" alt="" width={44} height={44}/>
    <span>Amro<b>Dent</b><small>Jerusalem</small></span>
  </a>;
}
function Header({slug}:{slug:string}) {
  const links=topics.map((path,i)=><a key={path} href={en(path)} aria-current={slug===path?'page':undefined}>{navNames[i]}</a>);
  return <header className="top"><div className="wrap bar">
    <Brand/><nav className="wide" aria-label="Main">{links}</nav>
    <a lang="he" dir="rtl" hrefLang="he" href={slug} className="language">עברית</a>
    {slug==='/emergency-dentist-jerusalem'?<a className="btn dark topbook" href={c.phoneHref}>Call clinic</a>:<a className="btn dark topbook" href="#request">Request a call</a>}
    <details className="menu"><summary>Menu</summary><nav aria-label="Mobile navigation">{links}<a href="#request">Request a call</a><a href={c.phoneHref}>Call {call}</a></nav></details>
  </div></header>;
}
function Quote(){
  return <section className="panel" id="estimate"><h2>What’s included in your estimate?</h2>
    <p>Check the items you understand or don’t need. Your remaining questions are listed below. Nothing you check is saved or sent.</p>
    <fieldset className="choices"><legend className="sr">Items reviewed</legend>
      {review.map(([label],i)=><label key={label}><input type="checkbox" value={i}/>{label}</label>)}
    </fieldset>
    <div className="row"><h3 aria-live="polite" id="remaining">6 questions to ask</h3><button type="button" className="textlink" id="clear-estimate" hidden>Reset list</button></div>
    <ul>{review.map(([,question])=><li key={question}>{question}</li>)}</ul>
    <p hidden id="complete">You’ve covered all six items. Bring your estimate to your visit to discuss the plan and alternatives.</p>
    <a className="btn dark" href="#request">Ask for a consultation</a>
  </section>;
}
function Comparison(){
  return <section><h2>Single implant or traditional bridge?</h2><div className="compare">
    {compare.map(([label,a,b])=><div key={label}><h3>{label}</h3><div className="pair"><p><b>Implant crown</b>{a}</p><p><b>Traditional bridge</b>{b}</p></div></div>)}
  </div></section>;
}
function Directory(){
  return <nav className="directory" aria-label="Treatment guides by topic">{enGroups.map(({title,pages})=>
    <section key={title}><h2>{title}</h2>{pages.map(p=><a key={p.slug} href={en(p.slug)}>{p.navLabel}<span aria-hidden="true">↗</span></a>)}</section>
  )}</nav>;
}
function Street(){
  return <><h2>Visit AmroDent</h2>
    <address>43 Emek Refaim Street<br/>Entrance B, second floor<br/>German Colony, Jerusalem</address>
    <p>Patient parking and elevator access are available.</p>
    <p>{hours}. Visits are by appointment.</p>
    <div className="actions"><a href={c.googleMapsUrl}>Google Maps ↗</a><a href={c.wazeUrl}>Waze ↗</a></div>
    <p>Call <a href={c.phoneHref}>{c.phoneDisplay}</a> in Israel or <a href={c.phoneHref}>{call}</a> from abroad.</p>
    <p>Using a US or other international number? <a href={c.whatsappHref}>Contact us on WhatsApp</a> to arrange a visit. Please keep medical records out of your message.</p>
  </>;
}
function Form({slug}:{slug:string}) {
  const urgent=slug==='/emergency-dentist-jerusalem';
  const index=urgent ? -1 : treatmentRoutes.findIndex(paths=>paths.includes(slug));
  return <section className="band" id="request">
    <div className="wrap consult">
      <div className="address"><Street/></div>
      <div className="formbox">
        {urgent?<><h2>Nonurgent requests only</h2><p>For urgent care <a href={c.phoneHref}>call the clinic now</a>. For a medical emergency in Israel, <a href="tel:101">call 101</a>. Do not wait for a callback.</p></>:<h2>Request a call</h2>}<p>We’ll call during office hours to discuss your visit. An appointment is confirmed only after we speak with you.</p>
        <noscript>To request a call online, enable JavaScript. You can also call <a href={c.phoneHref}>{call}</a>.</noscript>
        <form id="callback" lang="en" method="post" action="/api/crm?action=website-lead" hidden>
          <label>Full name<input autoComplete="name" name="fullName" required minLength={2} maxLength={120}/></label>
          <label>Israeli phone number<input autoComplete="tel" type="tel" name="phone" required maxLength={40} placeholder="05X XXX XXXX or +972…"/></label>
          <small>For a US number, please use <a href={c.whatsappHref}>WhatsApp</a> or call <a href={c.phoneHref}>{call}</a>.</small>
          <label>City (optional)<input name="city" maxLength={80} autoComplete="address-level2"/></label>
          <label>Reason for visit<select name="treatment" defaultValue={String(index<0?11:index)}>{treatments.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
          <label>Preferred time in Jerusalem<select name="callbackWindow" defaultValue="3">{callback.map(([value,x])=><option key={x} value={value}>{x}</option>)}</select></label>
          <input type="text" hidden aria-hidden="true" tabIndex={-1} name="website_url" autoComplete="off"/>
          <label className="check"><input name="consent" type="checkbox" required/><span>I agree to a call from AmroDent to arrange a consultation and accept the <a href="/en/privacy">privacy policy</a>.</span></label>
          <button className="btn dark" type="submit">Request my call</button>
        </form>
        <p id="result" role="status" tabIndex={-1}></p>
      </div>
    </div>
  </section>;
}
function Preferences(){
  return <section id="meta-privacy" className="panel">
    <h2>Measurement preferences</h2><p>Optional measurement applies only to visits to the Hebrew home page. With permission, Meta receives a general page visit for two advertising accounts, the website address, your IP address and browser details. No cookies, form entries, appointment details or treatment choices are included in this report.</p>
    <p>Declining has no effect on requesting an appointment. Your choice applies to this browser tab.</p>
    <p id="preference-status" role="status">Measurement is off unless you opt in.</p>
    <div className="actions" id="preference-actions" hidden><button className="btn dark" id="decline" type="button">Decline</button><button className="btn plain" id="allow" type="button">Allow measurement</button></div>
  </section>;
}

function Video({page:p}:{page:SitePage}){
  if(!p.videoKey)return null;
  const v=CLINIC_VIDEOS[p.videoKey];
  const caption = p.videoKey==='drAmroInterview'?'Meet Dr. Saadallah Amro':p.videoKey==='dentalImplants'?'Dental implants at AmroDent':'A tour of the Jerusalem clinic';
  return <figure className="film"><video playsInline controls preload="none" aria-label={caption+' (original video in Hebrew)'} src={v.localSrc} poster={v.posterSrc}></video><figcaption>{caption} · Original video in Hebrew, without English captions. {p.videoKey==='drAmroInterview'?'Dr. Amro discusses his approach to planning care and supporting patients during treatment.':p.videoKey==='dentalImplants'?'The video introduces bone assessment, 3D imaging and planning the final replacement teeth. The guide on this page explains these steps in English.':'The tour shows the clinic at 43 Emek Refaim Street, including the treatment area and digital planning equipment.'}</figcaption></figure>;
}
function Text({page:p}:{page:SitePage}){
  const list=(title:string,items?:string[])=>items?.length?<section><h2>{title}</h2><ul>{items.map(item=><li key={item}>{item}</li>)}</ul></section>:null;
  const gal=p.slug==='/gallery-patient-stories';
  const resources=PATIENT_GUIDES.map((g,i)=>({...g,label:guides[i]})).filter(g=>g.relatedSlugs.includes(p.slug));
  const sources=enSources(p.slug);
  const about=p.slug==='/about-dr-amro'||p.slug==='/editorial-policy';
  return <article className="reading">
    {p.overviewParagraphs.map(t=><p key={t}>{t}</p>)}
    {p.slug==='/privacy' && <Preferences/>}
    {p.slug==='/articles' && <Directory/>}
    {p.slug==='/dental-implant-prices' && <Quote/>}
    {p.slug==='/single-tooth-implant' && <Comparison/>}
    {p.slug==='/contact' && <div className="actions"><a className="btn plain" href={c.googleMapsUrl}>Open Google Maps ↗</a><a className="btn plain" href={c.wazeUrl}>Directions in Waze ↗</a></div>}
    {gal && <><div className="photos">{CLINIC_GALLERY.map((photo,i)=><figure key={photo.id}><Photo src={photo.localAuthenticSrc} sizes="(max-width:600px) 93vw, 360px" loading="lazy" alt={galleryCaptions[i]+' at AmroDent'}/><figcaption>{galleryCaptions[i]}</figcaption></figure>)}</div>
    <p><a href="/gallery-patient-stories" hrefLang="he">See the original gallery and patient stories in Hebrew ↗</a></p></>}
    {list('When this may help',p.indications)}
    {list('Other options to discuss',p.alternatives)}
    {p.stages?.length ? <section><h2>What to expect</h2><ol className="steps">{p.stages.map(stage=><li key={stage.step}><h3>{stage.title}</h3><p>{stage.description}</p></li>)}</ol></section>:null}
    {list('Risks and limitations',p.risksAndLimitations)}
    {list('Recovery and ongoing care',p.recoveryAndMaintenance)}
    {p.extraSections?.map(s=><section key={s.heading}><h2>{s.heading}</h2>{s.paragraphs.map(t=><p key={t}>{t}</p>)}{s.bullets?.length?<ul>{s.bullets.map(t=><li key={t}>{t}</li>)}</ul>:null}</section>)}
    <Video page={p}/>
    {p.faqs.length>0 && <section className="faq"><h2>Questions patients ask</h2>{p.faqs.map(f=><details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</section>}
    {resources.length>0 && <section className="resources"><h2>Clinic handouts in Hebrew</h2>{resources.map(g=><a href={g.href} key={g.key} hrefLang="he">{g.label} (PDF) ↗</a>)}</section>}
    {(sources.length>0 || about) && <section className="sources" id="sources"><h2>{about?'Credentials and sources':'Sources and further reading'}</h2>
      {sources.map(([name,url])=><a key={url} href={url}>{name} ↗</a>)}
      <a href={c.idaProfileUrl}>Dr. Amro’s Israeli Dental Association profile ↗</a><a href={c.ministryLicenseUrl}>Ministry of Health license search · {c.dentalLicense} ↗</a>
      {p.slug!=='/editorial-policy'&&<a href="/en/editorial-policy">How we prepare patient information</a>}
      <p>This information can help you prepare for a visit. Your dentist will need to examine you to recommend treatment.</p>
    </section>}
  </article>;
}
function Footer(){
  return <footer><div className="wrap"><div className="bottom"><Brand/><a href={c.phoneHref}>{call}</a><a href={c.whatsappHref}>WhatsApp</a><a href={c.googleMapsUrl}>43 Emek Refaim Street, Jerusalem</a></div>
    <nav className="footlinks" aria-label="Clinic information">
      {['/about-dr-amro','/articles','/gallery-patient-stories','/insurance-jerusalem','/faq','/contact','/privacy','/accessibility','/editorial-policy'].map(slug=><a key={slug} href={en(slug)}>{english[slug].navLabel}</a>)}
      <a href="/en/privacy#meta-privacy">Measurement preferences</a>
    </nav>
    <small>© AmroDent · Dr. Saadallah Amro · Dental license {c.dentalLicense}</small></div></footer>;
}
export function EnglishPage({page:p}:{page:SitePage}) {
  const slug=p.slug, home=slug==='/', urgent=slug==='/emergency-dentist-jerusalem';
  const [image,alt]=visual(p);
  const portrait=home||slug==='/about-dr-amro';
  const related=p.relatedSlugs.filter(s=>s!==slug&&s!=='/');
  const bookText = urgent ? 'Call the clinic' : 'Request a call';
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Header slug={slug}/>
    <main id="main">
      <div className={'intro'+(home?' home':'')}><div className="wrap hero">
        <div className="introcopy">
          {!home&&<nav className="crumb" aria-label="Breadcrumb"><a href="/en">Home</a> / <span aria-current="page">{p.navLabel}</span></nav>}
          <p className="kicker">{p.kicker}</p><h1>{p.h1}</h1>
          <p className="lead">{p.lead}</p>
          <div className="actions">
            <a className="btn dark" href={urgent?c.phoneHref:'#request'}>{bookText}<span aria-hidden="true">↗</span></a>
            <a className="btn plain" href={urgent?'tel:101':c.whatsappHref}>{urgent?'Call 101 for an ambulance':'WhatsApp'}</a>
          </div>
          {home&&<p className="call">Call <a href={c.phoneHref}>{call}</a> · <a href="/en/contact">Hours &amp; directions</a></p>}
        </div>
        <div className={'visual'+(portrait?' portrait':'')}>
          <Photo src={image} alt={alt} fetchPriority="high" sizes="(max-width: 800px) 94vw, (max-width: 1250px) 43vw, 530px"/>
          {portrait&&<div className="caption">Dr. Saadallah Amro<span>AmroDent · Jerusalem</span></div>}
        </div>
      </div></div>
      {home&&<div className="wrap start"><div className="row"><h2>What brings you in?</h2><a href="/en/articles">All patient guides ↗</a></div>
        <div className="cards">{firstSteps.map(([title,desc,path])=><a key={path} href={en(path)}><b>{title}</b><span>{desc} →</span></a>)}</div>
        <div className="popular">{['/clear-aligners','/emergency-dentist-jerusalem','/wisdom-tooth-extraction','/deep-sedation','/dental-veneers','/insurance-jerusalem'].map(s=><a href={en(s)} key={s}>{english[s].navLabel}</a>)}</div>
      </div>}
      <div className="wrap layout">
        <Text page={p}/>
        <aside><div className="side"><h2>{home?'Your first visit':'Plan your visit'}</h2>
          <p>43 Emek Refaim Street<br/>Entrance B, second floor<br/>German Colony, Jerusalem</p><p>{hours}.</p>
          <a href={c.phoneHref}>{call}</a>
          <a href="/en/contact">Parking &amp; directions ↗</a>
          {urgent?<a className="btn dark" href={c.phoneHref}>Call the clinic</a>:<a className="btn dark" href="#request">Request a call</a>}</div>
          {related.length>0&&<nav aria-label="Related pages"><h3>Explore further</h3>{related.map(s=><a href={en(s)} key={s}>{english[s].navLabel} →</a>)}</nav>}
        </aside>
      </div>
      <Form slug={slug}/>
    </main>
    <Footer/>
    <nav className="quick" aria-label="Quick contact"><a href={c.phoneHref}>Call clinic</a><a href={c.whatsappHref}>WhatsApp</a>{urgent?<a href="tel:101">Ambulance 101</a>:<a href="#request">Request a call</a>}</nav>
  </>;
}
