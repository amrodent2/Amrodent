import {useState} from 'react';
import {ArrowLeft, Check, MapPin} from 'lucide-react';
import {guideGroups, modifiedOn, patientSources} from '../data/patientGuides';
import {SITE_CONFIG} from '../config/siteConfig';
import {useSiteLanguage} from '../siteLanguage';
import {enGroupNames, enSources} from '../data/enReferences';

const startsEn = [
  ['I’m missing one tooth', 'Compare an implant and a bridge', '/single-tooth-implant'],
  ['I’m missing several teeth', 'Explore implant options', '/dental-implants-jerusalem'],
  ['I need a full treatment plan', 'See which teeth can be saved', '/full-mouth-rehabilitation-jerusalem'],
  ['I have an estimate', 'Check six items before your visit', '/dental-implant-prices']
];

const startsHe = [
  ['חסרה לי שן אחת', 'שתל, גשר וההבדלים ביניהם', '/single-tooth-implant'],
  ['חסרות לי כמה שיניים', 'אפשרויות להשתלה ולשיקום', '/dental-implants-jerusalem'],
  ['יש לי תוכנית לשיקום הלסת', 'שימור שיניים, גשר או תותבת', '/full-mouth-rehabilitation-jerusalem'],
  ['קיבלתי הצעת מחיר', 'רשימת שאלות לקראת הייעוץ', '/dental-implant-prices']
];

export function StartingPoints(){
 const {en,t,href}=useSiteLanguage();
 const starts=en?startsEn:startsHe;
 return <nav aria-labelledby="patient-start" className="bg-[#F7F4EE] px-5 py-8 md:py-11">
  <div className="mx-auto max-w-6xl">
   <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
    <h2 id="patient-start" className="font-display text-2xl md:text-3xl text-[#211914]">{t('השתלות ושיקום הפה בירושלים · מה תרצו לברר?', 'What brings you in?')}</h2>
    <a className="text-[#7E4024] underline underline-offset-4" href={href('/articles')}>{t('לכל מדריכי הטיפול', 'All patient guides')}</a>
   </div>
   <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
    {starts.map(([title,subtitle,slug])=><li key={slug}>
      <a href={href(slug)} className="h-full flex items-center justify-between gap-3 rounded-xl border border-[#D8CEBE] bg-white p-4 md:p-5 hover:border-[#93562E] focus-visible:outline-2 focus-visible:outline-[#93562E]">
       <span><strong className="block font-medium text-[#231912]">{title}</strong>
       <span className="block text-sm text-[#62564B] mt-1">{subtitle}</span></span>
       <ArrowLeft className="ltr:rotate-180 h-5 w-5 shrink-0 text-[#93562E]" aria-hidden="true"/>
      </a>
    </li>)}
   </ul>
  </div>
 </nav>
}

export function GuideDirectory(){
 const {en,t,href,pages}=useSiteLanguage();
 const groups: typeof guideGroups = en ? guideGroups.map(([,items],i) =>
   [enGroupNames[i], items.map(([slug]) => [slug,pages[slug].navLabel])]
 ) : guideGroups;
 return <nav aria-label={t('מדריכים לפי נושא','Treatment guides by topic')} className="grid gap-8 md:grid-cols-2">
  {groups.map(([group,items])=><section key={group}>
    <h2 className="font-display text-2xl text-[#261B14] mb-3">{group}</h2>
    <ul className="divide-y divide-[#E6DBCB]">
      {items.map(([slug,label])=><li key={slug}><a href={href(slug)} className="py-3 flex gap-4 justify-between items-center text-[#804322] hover:underline underline-offset-4">{label}
        <ArrowLeft className="ltr:rotate-180 w-4 h-4 shrink-0" aria-hidden="true"/>
      </a></li>)}
    </ul>
  </section>)}
 </nav>
}

const questionsEn=[
 ['Scans and planning', 'Which scans do I need, and what will the imaging center bill separately?'],
 ['Preparing the site', 'Will I need extractions, a bone graft or a sinus lift? How would these change the estimate?'],
 ['Implants and connectors', 'How many implants and connecting pieces does each jaw need?'],
 ['While I heal', 'Is a temporary tooth or bridge included? Who covers adjustments or repairs?'],
 ['Final teeth', 'Which teeth and materials are included? Does the estimate cover lab fees?'],
 ['Aftercare', 'Which follow-up visits are included and what maintenance is billed separately?']
];
const questionsHe=[
 ['צילומים ותכנון', 'אילו צילומים נדרשים ומה משלמים למכון הדמיה בנפרד?'],
 ['הכנות להשתלה', 'האם מתוכננת עקירה, בניית עצם או הרמת סינוס, וכיצד ישתנה המחיר אם יהיה בהן צורך?'],
 ['שתלים ומבנים', 'כמה שתלים וכמה חלקי חיבור מתוכננים בכל לסת?'],
 ['תקופת ההחלמה', 'איזה פתרון זמני מוצע ומה כלול אם צריך להתאים או לתקן אותו?'],
 ['השיקום הסופי', 'כמה שיניים יושלמו, מאיזה חומר והאם ההצעה כוללת את עבודת המעבדה?'],
 ['לאחר המסירה', 'אילו ביקורות כלולות ואילו טיפולי תחזוקה כרוכים בתשלום נוסף?']
];

export function QuoteReview({onBookClick}:{onBookClick:()=>void}){
 const {en,t}=useSiteLanguage();
 const questions=en?questionsEn:questionsHe;
 const [done,setDone]=useState<number[]>([]);
 const remaining=questions.filter((_,i)=>!done.includes(i));
 return <section id={en?'estimate':undefined} className="bg-[#F9F6F0] rounded-2xl border border-[#D8CEBE] p-5 md:p-8" aria-labelledby="quote-title">
   <h2 id="quote-title" className="font-display text-2xl md:text-3xl">{t('מה עוד כדאי לשאול על ההצעה שקיבלתם?','What’s included in your estimate?')}</h2>
   <p className="mt-3 leading-7">{t('סמנו כל סעיף שכבר ברור לכם או שאינו נוגע לתוכנית שלכם. אפשר לסמן בלי להזין שם, סכומים או מידע רפואי. הסימונים נשארים בעמוד בלבד.', 'Check the items you understand or don’t need. Your remaining questions are listed below. Nothing you check is saved or sent.')}</p>
   <fieldset className="mt-5">
    <legend className="sr-only">{t('סעיפים שבדקתי בהצעה','Items reviewed')}</legend>
    <div className="grid gap-2 sm:grid-cols-2">
     {questions.map(([label],i)=><label key={label} className="flex gap-3 bg-white border border-[#DED4C5] rounded-lg p-3 items-center cursor-pointer">
      <input type="checkbox" checked={done.includes(i)} className="h-5 w-5 accent-[#804322]" onChange={()=>setDone(prev=>prev.includes(i)?prev.filter(n=>n!==i):[...prev,i])}/>
      {label}
     </label>)}
    </div>
   </fieldset>
   <div className="mt-6 border-t border-[#D8CEBE] pt-5">
    <div className="flex flex-wrap gap-3 items-center justify-between">
     <h3 className="text-lg font-medium" aria-live="polite">{remaining.length ? t('שאלות שנותרו לבירור ('+remaining.length+')',remaining.length+(remaining.length===1?' question to ask':' questions to ask')) : t('עברתם על כל הסעיפים','You’ve covered all six items')}</h3>
     <button type="button" className="text-sm text-[#743917] underline underline-offset-4 p-2" onClick={()=>setDone([])}>{t('איפוס הרשימה','Reset list')}</button>
    </div>
    {remaining.length ? <ul className="space-y-3 mt-3">{remaining.map(([label,q])=><li className="flex items-start gap-2 leading-7" key={label}>
      <span aria-hidden="true" className="mt-3 w-1.5 h-1.5 rounded-full bg-[#955433] shrink-0"/>{q}
    </li>)}</ul> : <p className="mt-3 flex gap-2"><Check aria-hidden="true" className="shrink-0"/>{t('אפשר להביא את ההצעה לפגישה ולברר אם יש חלופות שכדאי לשקול.','Bring your estimate to your visit to discuss the plan and alternatives.')}</p>}
   </div>
   <button type="button" className="mt-6 bg-[#241B14] text-white px-6 py-3 rounded-lg hover:bg-[#824525]" onClick={onBookClick}>{t('בקשו שיחה לתיאום ייעוץ','Request a consultation')}</button>
 </section>
}

export function PatientSources({slug}:{slug:string}){
 const {en,t,href}=useSiteLanguage();
 const sources=en?enSources(slug):patientSources[slug];
 const hasSources=Boolean(sources?.length);
 if(!hasSources && slug!=='/about-dr-amro' && !(en && slug==='/editorial-policy'))return null;
 const date=en?'2027-01-01':modifiedOn(slug);
 return <section id={en?'sources':undefined} className="pt-6 border-t border-[#D8CEBE] text-sm text-[#514A42] leading-7 space-y-3">
  <h2 className="font-display text-2xl text-[#241B14]">{hasSources?t('מקורות והכנה לפגישה','Sources and further reading'):t('פרטי רישוי ומקורות','Credentials and sources')}</h2>
  {(hasSources || en) && <p>{t('המידע נועד להכנה לשיחה עם רופא השיניים. בחירת הטיפול, החלופות וזמן ההחלמה תלויים בבדיקה אישית.', 'This information can help you prepare for a visit. Your dentist will need to examine you to recommend treatment and discuss alternatives and recovery.')}</p>}
  {hasSources && <>
   <ul>{sources.map(([label,url])=><li key={url}><a href={url} className="inline-block py-1 underline underline-offset-4 text-[#743917]">{label}</a></li>)}</ul>
   {patientSources[slug] && slug!=='/dental-implant-prices' && <p><a className="underline underline-offset-4" href={href('/dental-implant-prices')}>{t('לרשימת השאלות לבדיקת הצעת מחיר','Review your implant estimate')}</a></p>}
  </>}
  <p className="flex flex-wrap gap-x-4">
   <a href={SITE_CONFIG.idaProfileUrl} className="underline underline-offset-4">{t('ד״ר סעדאללה עמרו בהסתדרות לרפואת שיניים','Dr. Amro’s Israel Dental Association profile')}</a>
   <a href={SITE_CONFIG.ministryLicenseUrl} className="underline underline-offset-4">{t('מאגר משרד הבריאות · רישיון 2138775','Ministry of Health license search · '+SITE_CONFIG.dentalLicense)}</a>
   {slug!=='/editorial-policy' && <a href={href('/editorial-policy')} className="underline underline-offset-4">{t('מדיניות העריכה','How we prepare patient information')}</a>}
  </p>
  <p>{t('עדכון המידע והקישורים','Information and links updated')} <time dateTime={date}>{en?new Date(date).toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'}):date.split('-').reverse().join('.')}</time></p>
 </section>
}

export function Directions(){
 const {t}=useSiteLanguage();
 return <div className="flex flex-wrap gap-3">
  {[[SITE_CONFIG.googleMapsUrl,'Google Maps'],[SITE_CONFIG.wazeUrl,'Waze']].map(([url,label])=>
    <a key={label} href={url} className="inline-flex gap-2 items-center px-5 py-3 border border-[#BDA78E] rounded-lg text-[#713A1D] hover:bg-[#F7F4EE]"><MapPin className="w-4 h-4" aria-hidden="true"/>{t('ניווט עם','Open in')} <bdi>{label}</bdi></a>)}
 </div>
}

const differencesEn = [
 ['What holds the tooth in place?', 'An implant in the jawbone supports the crown.', 'The teeth next to the gap support the bridge.'],
 ['What about the neighboring teeth?', 'Usually they do not have to be reshaped.', 'A traditional bridge usually requires reshaping the supporting teeth for crowns.'],
 ['What affects timing?', 'Healing, bone preparation and the need for a temporary tooth.', 'The condition of the supporting teeth and the time to make and fit the bridge.'],
 ['How do I clean it?', 'Clean around the crown and along the gumline.', 'Clean under the replacement tooth and around the supporting teeth.']
];
const differencesHe = [
 ['על מה נשענת השן החדשה?', 'על שתל שמוחדר לעצם הלסת בניתוח.', 'על שיניים סמוכות שמשמשות עוגנים לגשר.'],
 ['מה קורה לשיניים הסמוכות?', 'בדרך כלל אין צורך להשחיז אותן כדי לתמוך בכתר.', 'בגשר רגיל מכינים את שיני התמיכה לכתרים. כדאי לברר מה מצבן כיום.'],
 ['מה משפיע על לוח הזמנים?', 'ההחלמה מההשתלה והצורך בהכנת עצם או בכתר זמני.', 'מצב שיני התמיכה והשלבים הדרושים להכנת הגשר ולהתאמתו.'],
 ['מה ללמוד לפני המסירה?', 'כיצד לנקות סביב הכתר ובקו החניכיים.', 'כיצד לנקות מתחת לשן המשלימה את המרווח וסביב שיני התמיכה.']
];
export function SingleToothOptions(){
 const {en,t}=useSiteLanguage();
 const differences=en?differencesEn:differencesHe;
 return <section>
  <h2 className="font-display text-2xl md:text-3xl text-[#241B14] mb-5">{t('שתל או גשר להשלמת שן אחת?','Single implant or traditional bridge?')}</h2>
  <dl className="border border-[#D8CEBE] rounded-xl overflow-hidden">
   {differences.map(([question,implant,bridge])=><div key={question}>
    <dt className="px-4 py-3 font-medium bg-[#F5F0E8]">{question}</dt>
    <dd className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 px-4 py-4 leading-7">
     <div><strong className="block text-sm text-[#743917]">{t('כתר על שתל','Implant crown')}</strong>{implant}</div>
     <div><strong className="block text-sm text-[#743917]">{t('גשר על שיניים טבעיות','Traditional bridge')}</strong>{bridge}</div>
    </dd>
   </div>)}
  </dl>
 </section>
}
