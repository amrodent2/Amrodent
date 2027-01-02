import {videoGuides} from './videoGuides';
// Visible reading lists and metadata share the same sources. These dates
// refer to edits to the patient information, not clinical sign-off.
const fda = ['FDA · בחירת מערכת השתלים, סיכונים ומעקב', 'https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know'];
const timing = ['ITI · מועד ההשתלה ומועד חיבור השיקום', 'https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/implant-placement-and-loading-protocols/1802'];
const arch = ['ITI · מספר השתלים ופיזורם בשיקום לסת שלמה', 'https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/number-of-implants-placed-for-complete-arch-fixed-prostheses/1701'];
const bridge = ['ADA · סוגי גשרים דנטליים', 'https://www.mouthhealthy.org/all-topics-a-z/bridges'];
const perio = 'https://www.perio.org/for-patients/periodontal-treatments-and-procedures/dental-implant-procedures/';
const sinus = ['האקדמיה האמריקאית לפריודונטיה · הרמת סינוס', perio + 'sinus-augmentation/'];
const bone = ['האקדמיה האמריקאית לפריודונטיה · הכנת הלסת להשתלה', perio];
export const patientSources: Record<string, string[][]> = {
  '/dental-implants-jerusalem': [fda, timing, bridge],
  '/single-tooth-implant': [['האקדמיה האמריקאית לפריודונטיה · השלמת שן בודדת', perio+'single-tooth-dental-implants/'], bridge],
  '/full-mouth-rehabilitation-jerusalem': [arch, bridge],
  '/same-day-implants': [timing, fda],
  '/all-on-4': [arch, timing],
  '/all-on-6': [arch, fda],
  '/bone-grafting': [bone, sinus],
  '/implants-low-bone': [bone, arch],
  '/open-sinus-lift': [sinus],
  '/closed-sinus-lift': [sinus],
  '/dental-implant-prices': [fda, bridge],
  '/computer-guided-implants': [timing, fda]
};
export const guideGroups: [string, [string, string][]][] = [
  ['השלמת שיניים חסרות', [
    ['/dental-implants-jerusalem', 'מה בודקים לפני השתלת שיניים?'],
    ['/single-tooth-implant', 'חסרה שן אחת. איך בוחרים בין שתל לגשר?'],
    ['/same-day-implants', 'מתי אפשר לחבר שן זמנית לשתל?'],
    ['/full-mouth-rehabilitation-jerusalem', 'אילו שיניים אפשר לשמר בשיקום הפה?'],
    ['/all-on-4', 'איך ארבעה שתלים יכולים לתמוך בגשר שלם?'],
    ['/all-on-6', 'מתי שוקלים שישה שתלים בלסת?']
  ]],
  ['הדמיה, עצם ותכנון הניתוח', [
    ['/implants-low-bone', 'אמרו לי שחסרה עצם. מה כדאי לברר?'],
    ['/bone-grafting', 'מתי מתכננים בניית עצם כשלב נפרד?'],
    ['/open-sinus-lift', 'מה עושים בהרמת סינוס פתוחה?'],
    ['/closed-sinus-lift', 'מתי מתאימה הרמת סינוס סגורה?'],
    ['/computer-guided-implants', 'איך משתמשים בסד כירורגי?'],
    ['/digital-dentistry', 'מה רואים בסריקה דיגיטלית?']
  ]],
  ['שמירה על השיניים ומראה החיוך', [
    ['/clear-aligners', 'מה כוללת תוכנית ליישור שקוף?'],
    ['/zirconia-crowns', 'מתי שוקלים כתר זירקוניה?'],
    ['/dental-veneers', 'מה בודקים לפני ציפויי חרסינה?'],
    ['/root-canal-treatment', 'מתי טיפול שורש יכול לעזור לשמור על שן?']
  ]],
  ['כאב, חשש ותכנון הביקור', [
    ['/emergency-dentist-jerusalem', 'איך פונים לעזרה דחופה בירושלים?'],
    ['/wisdom-tooth-extraction', 'מה להביא לבירור לפני עקירת שן בינה?'],
    ['/dental-anxiety', 'איך מתכוננים לבדיקה כשחוששים מטיפול?'],
    ['/deep-sedation', 'היכן מתבצע טשטוש עמוק עם רופא מרדים?'],
    ['/dental-implant-prices', 'מה כדאי לבדוק בהצעת מחיר להשתלה?'],
    ['/insurance-jerusalem', 'איך בודקים את תנאי הביטוח לפני שמתחילים?']
  ]]
];
const visitCitations: Record<string,string[]> = {
  '/clear-aligners':['https://aaoinfo.org/treatments/aligners/'],
  '/wisdom-tooth-extraction':['https://www.nhs.uk/tests-and-treatments/wisdom-tooth-removal/'],
  '/deep-sedation':['https://madeforthismoment.asahq.org/anesthesia-101/types-of-anesthesia/ivmonitored-sedation/']
};
const revised = new Set(['/', '/contact', '/articles', '/faq', '/editorial-policy', ...Object.keys(patientSources)]);
export function modifiedOn(slug: string) {
  if (videoGuides[slug]) return '2027-01-02';
  if (revised.has(slug)) return '2027-01-01';
  return ['/about-dr-amro','/insurance-jerusalem','/deep-sedation','/clear-aligners','/wisdom-tooth-extraction'].includes(slug) ? '2026-12-29' : '2026-12-27';
}
export function pageEvidence(slug: string) {
  const sources = slug === '/' ? [timing,fda] : patientSources[slug];
  const citation = sources ? sources.map(pair=>pair[1]) : visitCitations[slug];
  return {dateModified:modifiedOn(slug), ...(citation ? {citation} : {})};
}
export function guideList(site: string) {
  return {
    '@type':'ItemList', '@id':site+'/articles#guides',
    itemListElement:guideGroups.flatMap(([,items])=>items).map(([path,name],index)=>({
      '@type':'ListItem', position:index+1, url:site+path, name
    }))
  };
}
