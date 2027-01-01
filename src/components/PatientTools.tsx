import {useState} from 'react';
import {ArrowLeft, Check, MapPin} from 'lucide-react';
import {guideGroups, modifiedOn, patientSources} from '../data/patientGuides';
import {SITE_CONFIG} from '../config/siteConfig';

const starts = [
  ['חסרה לי שן אחת', 'שתל, גשר וההבדלים ביניהם', '/single-tooth-implant'],
  ['חסרות לי כמה שיניים', 'אפשרויות להשתלה ולשיקום', '/dental-implants-jerusalem'],
  ['יש לי תוכנית לשיקום הלסת', 'שימור שיניים, גשר או תותבת', '/full-mouth-rehabilitation-jerusalem'],
  ['קיבלתי הצעת מחיר', 'רשימת שאלות לקראת הייעוץ', '/dental-implant-prices']
];

export function StartingPoints(){
 return <nav aria-labelledby="patient-start" className="bg-[#F7F4EE] px-5 py-8 md:py-11">
  <div className="mx-auto max-w-6xl">
   <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
    <h2 id="patient-start" className="font-display text-2xl md:text-3xl text-[#211914]">השתלות ושיקום הפה בירושלים · מה תרצו לברר?</h2>
    <a className="text-[#7E4024] underline underline-offset-4" href="/articles">לכל מדריכי הטיפול</a>
   </div>
   <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
    {starts.map(([title,subtitle,href])=><li key={href}>
      <a href={href} className="h-full flex items-center justify-between gap-3 rounded-xl border border-[#D8CEBE] bg-white p-4 md:p-5 hover:border-[#93562E] focus-visible:outline-2 focus-visible:outline-[#93562E]">
       <span><strong className="block font-medium text-[#231912]">{title}</strong>
       <span className="block text-sm text-[#62564B] mt-1">{subtitle}</span></span>
       <ArrowLeft className="h-5 w-5 shrink-0 text-[#93562E]" aria-hidden="true"/>
      </a>
    </li>)}
   </ul>
  </div>
 </nav>
}

export function GuideDirectory(){
 return <nav aria-label="מדריכים לפי נושא" className="grid gap-8 md:grid-cols-2">
  {guideGroups.map(([group,items])=><section key={group}>
    <h2 className="font-display text-2xl text-[#261B14] mb-3">{group}</h2>
    <ul className="divide-y divide-[#E6DBCB]">
      {items.map(([href,label])=><li key={href}><a href={href} className="py-3 flex gap-4 justify-between items-center text-[#804322] hover:underline underline-offset-4">{label}
        <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true"/>
      </a></li>)}
    </ul>
  </section>)}
 </nav>
}

const questions=[
 ['צילומים ותכנון', 'אילו צילומים נדרשים ומה משלמים למכון הדמיה בנפרד?'],
 ['הכנות להשתלה', 'האם מתוכננת עקירה, בניית עצם או הרמת סינוס, וכיצד ישתנה המחיר אם יהיה בהן צורך?'],
 ['שתלים ומבנים', 'כמה שתלים וכמה חלקי חיבור מתוכננים בכל לסת?'],
 ['תקופת ההחלמה', 'איזה פתרון זמני מוצע ומה כלול אם צריך להתאים או לתקן אותו?'],
 ['השיקום הסופי', 'כמה שיניים יושלמו, מאיזה חומר והאם ההצעה כוללת את עבודת המעבדה?'],
 ['לאחר המסירה', 'אילו ביקורות כלולות ואילו טיפולי תחזוקה כרוכים בתשלום נוסף?']
];

export function QuoteReview({onBookClick}:{onBookClick:()=>void}){
 const [done,setDone]=useState<number[]>([]);
 const remaining=questions.filter((_,i)=>!done.includes(i));
 return <section className="bg-[#F9F6F0] rounded-2xl border border-[#D8CEBE] p-5 md:p-8" aria-labelledby="quote-title">
   <h2 id="quote-title" className="font-display text-2xl md:text-3xl">מה עוד כדאי לשאול על ההצעה שקיבלתם?</h2>
   <p className="mt-3 leading-7">סמנו כל סעיף שכבר ברור לכם או שאינו נוגע לתוכנית שלכם. אפשר לסמן בלי להזין שם, סכומים או מידע רפואי. הסימונים נשארים בעמוד בלבד.</p>
   <fieldset className="mt-5">
    <legend className="sr-only">סעיפים שבדקתי בהצעה</legend>
    <div className="grid gap-2 sm:grid-cols-2">
     {questions.map(([label],i)=><label key={label} className="flex gap-3 bg-white border border-[#DED4C5] rounded-lg p-3 items-center cursor-pointer">
      <input type="checkbox" checked={done.includes(i)} className="h-5 w-5 accent-[#804322]" onChange={()=>setDone(prev=>prev.includes(i)?prev.filter(n=>n!==i):[...prev,i])}/>
      {label}
     </label>)}
    </div>
   </fieldset>
   <div className="mt-6 border-t border-[#D8CEBE] pt-5">
    <div className="flex flex-wrap gap-3 items-center justify-between">
     <h3 className="text-lg font-medium" aria-live="polite">{remaining.length ? 'שאלות שנותרו לבירור ('+remaining.length+')' : 'עברתם על כל הסעיפים'}</h3>
     <button type="button" className="text-sm text-[#743917] underline underline-offset-4 p-2" onClick={()=>setDone([])}>איפוס הרשימה</button>
    </div>
    {remaining.length ? <ul className="space-y-3 mt-3">{remaining.map(([label,q])=><li className="flex items-start gap-2 leading-7" key={label}>
      <span aria-hidden="true" className="mt-3 w-1.5 h-1.5 rounded-full bg-[#955433] shrink-0"/>{q}
    </li>)}</ul> : <p className="mt-3 flex gap-2"><Check aria-hidden="true" className="shrink-0"/>אפשר להביא את ההצעה לפגישה ולברר אם יש חלופות שכדאי לשקול.</p>}
   </div>
   <button type="button" className="mt-6 bg-[#241B14] text-white px-6 py-3 rounded-lg hover:bg-[#824525]" onClick={onBookClick}>בקשו שיחה לתיאום ייעוץ</button>
 </section>
}

export function PatientSources({slug}:{slug:string}){
 const sources=patientSources[slug];
 if(!sources && slug!=='/about-dr-amro')return null;
 const date=modifiedOn(slug);
 return <section className="pt-6 border-t border-[#D8CEBE] text-sm text-[#514A42] leading-7 space-y-3">
  <h2 className="font-display text-2xl text-[#241B14]">{sources?'מקורות והכנה לפגישה':'פרטי רישוי ומקורות'}</h2>
  {sources && <>
   <p>המידע נועד להכנה לשיחה עם רופא השיניים. בחירת הטיפול, החלופות וזמן ההחלמה תלויים בבדיקה אישית.</p>
   <ul>{sources.map(([label,url])=><li key={url}><a href={url} className="inline-block py-1 underline underline-offset-4 text-[#743917]">{label}</a></li>)}</ul>
   {slug!=='/dental-implant-prices' && <p><a className="underline underline-offset-4" href="/dental-implant-prices">לרשימת השאלות לבדיקת הצעת מחיר</a></p>}
  </>}
  <p className="flex flex-wrap gap-x-4">
   <a href={SITE_CONFIG.idaProfileUrl} className="underline underline-offset-4">ד״ר סעדאללה עמרו בהסתדרות לרפואת שיניים</a>
   <a href={SITE_CONFIG.ministryLicenseUrl} className="underline underline-offset-4">מאגר משרד הבריאות · רישיון 2138775</a>
   <a href="/editorial-policy" className="underline underline-offset-4">מדיניות העריכה</a>
  </p>
  <p>עדכון המידע והקישורים <time dateTime={date}>{date.split('-').reverse().join('.')}</time></p>
 </section>
}

export function Directions(){
 return <div className="flex flex-wrap gap-3">
  {[[SITE_CONFIG.googleMapsUrl,'Google Maps'],[SITE_CONFIG.wazeUrl,'Waze']].map(([url,label])=>
    <a key={label} href={url} className="inline-flex gap-2 items-center px-5 py-3 border border-[#BDA78E] rounded-lg text-[#713A1D] hover:bg-[#F7F4EE]"><MapPin className="w-4 h-4" aria-hidden="true"/>ניווט עם <bdi>{label}</bdi></a>)}
 </div>
}

const differences = [
 ['על מה נשענת השן החדשה?', 'על שתל שמוחדר לעצם הלסת בניתוח.', 'על שיניים סמוכות שמשמשות עוגנים לגשר.'],
 ['מה קורה לשיניים הסמוכות?', 'בדרך כלל אין צורך להשחיז אותן כדי לתמוך בכתר.', 'בגשר רגיל מכינים את שיני התמיכה לכתרים. כדאי לברר מה מצבן כיום.'],
 ['מה משפיע על לוח הזמנים?', 'ההחלמה מההשתלה והצורך בהכנת עצם או בכתר זמני.', 'מצב שיני התמיכה והשלבים הדרושים להכנת הגשר ולהתאמתו.'],
 ['מה ללמוד לפני המסירה?', 'כיצד לנקות סביב הכתר ובקו החניכיים.', 'כיצד לנקות מתחת לשן המשלימה את המרווח וסביב שיני התמיכה.']
];
export function SingleToothOptions(){
 return <section>
  <h2 className="font-display text-2xl md:text-3xl text-[#241B14] mb-5">שתל או גשר להשלמת שן אחת?</h2>
  <dl className="border border-[#D8CEBE] rounded-xl overflow-hidden">
   {differences.map(([question,implant,bridge])=><div key={question}>
    <dt className="px-4 py-3 font-medium bg-[#F5F0E8]">{question}</dt>
    <dd className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 px-4 py-4 leading-7">
     <div><strong className="block text-sm text-[#743917]">כתר על שתל</strong>{implant}</div>
     <div><strong className="block text-sm text-[#743917]">גשר על שיניים טבעיות</strong>{bridge}</div>
    </dd>
   </div>)}
  </dl>
 </section>
}
