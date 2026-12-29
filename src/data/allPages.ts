import {SitePage} from './types';
import {IMPLANT_PAGES} from './pagesImplants';
import {TREATMENT_PAGES} from './pagesTreatments';
import {CLINIC_PAGES} from './pagesClinic';

// Questions about coordinating care across services. Both the rendered FAQ
// and the structured data use this same page collection.
const visitQuestions: Record<string, {question: string; answer: string; links: string[]}> = {
  '/': {
    question: 'איך קובעים תור לרופא שיניים בירושלים כשלא בטוחים איזה טיפול צריך?',
    answer: 'אפשר להתקשר למרפאת AmroDent של ד״ר סעדאללה עמרו בטלפון 02-6510251 ולתאר מה מפריע לכם. אם קיבלתם הפניה או תוכנית טיפול, ציינו זאת בשיחה. המרפאה נמצאת בעמק רפאים 43, כניסה ב׳, קומה 2, במושבה הגרמנית בירושלים.',
    links: [],
  },
  '/dental-implants-jerusalem': {
    question: 'אני חושש מהשתלת שיניים. אפשר לבדוק התאמה לטשטוש עמוק בירושלים?',
    answer: 'כן. בזמן קביעת הייעוץ ב־AmroDent ציינו שאתם מעוניינים לברר על טשטוש עמוק. בפגישה תוכלו לברר אילו שלבים בתוכנית ההשתלה דורשים פעולה כירורגית ומה אפשר לתאם עם רופא מרדים. סדציה עמוקה מתבצעת במרפאה לאחר בדיקת התאמה. הרדמה כללית מתבצעת בבית חולים בלבד.',
    links: ['/deep-sedation'],
  },
  '/full-mouth-rehabilitation-jerusalem': {
    question: 'יש לי כבר שתלים וכתרים ישנים. מה להביא לפגישה על שיקום הפה?',
    answer: 'אם יש ברשותכם מסמך עם פרטי השתלים, צילומים קודמים או סיכום מהמרפאה שטיפלה בכם, הביאו אותם לפגישה. כדאי לרשום מה מפריע לכם בלעיסה, בדיבור או במראה החיוך ולשאול אילו חלקים מהשיקום הקיים אפשר לשמר ומה נדרש להחליף.',
    links: ['/deep-sedation'],
  },
  '/clear-aligners': {
    question: 'אני מתכנן גם שתל וגם יישור שיניים שקוף. איזו פגישה לקבוע קודם?',
    answer: 'כבר בקביעת התור בעמק רפאים ציינו את שני הטיפולים. הביאו את תוכנית ההשתלה אם יש לכם אחת. בקשו לראות בתכנון היכן אמורה להיות השן החסרה בסיום היישור, כמה מקום יישאר עבורה ובאיזה שלב מתוכנן השיקום. סדר הטיפולים נקבע לאחר בדיקה.',
    links: ['/single-tooth-implant'],
  },
  '/wisdom-tooth-extraction': {
    question: 'קיבלתי הפניה לעקירת שתי שיני בינה בטשטוש בירושלים. מה לציין כשקובעים תור?',
    answer: 'ציינו אילו שיניים מופיעות בהפניה, אם אחת מהן כלואה ואילו צילומים כבר יש לכם. בייעוץ ב־AmroDent אפשר לברר אם לתכנן את העקירות יחד או בנפרד. אם אתם מעוניינים בסדציה עמוקה, ציינו זאת מראש כדי לברר התאמה ותיאום עם רופא מרדים במרפאה.',
    links: [],
  },
  '/deep-sedation': {
    question: 'בהפניה לעקירת שן בינה כתוב ״הרדמה כללית״. האם להגיע למרפאה בעמק רפאים לטיפול?',
    answer: 'טיפול בהרדמה כללית מתבצע בבית חולים בלבד. במרפאת AmroDent בירושלים ניתן לברר התאמה לסדציה עמוקה (טשטוש עמוק) עם רופא מרדים. בעת תיאום הפגישה קראו לצוות את הנוסח המדויק של ההפניה ובררו היכן יתקיים הטיפול לפני ההגעה.',
    links: ['/wisdom-tooth-extraction'],
  },
};

function withVisitQuestion(page: SitePage): SitePage {
  const item = visitQuestions[page.slug];
  if (!item) return page;
  const {question, answer, links} = item;
  return {
    ...page,
    faqs: [...page.faqs, {question, answer}],
    relatedSlugs: Array.from(new Set([...page.relatedSlugs, ...links])),
  };
}

export const ALL_PAGES: SitePage[] = [
  ...IMPLANT_PAGES,
  ...TREATMENT_PAGES,
  ...CLINIC_PAGES,
].map(withVisitQuestion);

export const PAGE_BY_SLUG: Record<string, SitePage> = Object.fromEntries(
  ALL_PAGES.map((page) => [page.slug, page])
);

export const PRIMARY_TREATMENT_SLUGS = [
  '/dental-implants-jerusalem',
  '/full-mouth-rehabilitation-jerusalem',
  '/same-day-implants',
  '/all-on-4',
  '/all-on-6',
  '/single-tooth-implant',
  '/bone-grafting',
  '/open-sinus-lift',
  '/closed-sinus-lift',
  '/implants-low-bone',
  '/deep-sedation',
  '/dental-anxiety',
  '/digital-dentistry',
  '/computer-guided-implants',
  '/zirconia-crowns',
  '/dental-veneers',
  '/clear-aligners',
  '/root-canal-treatment',
  '/wisdom-tooth-extraction',
  '/emergency-dentist-jerusalem',
] as const;

export const FOOTER_NAV_GROUPS = [
  {
    title: 'השתלות וכירורגיה',
    slugs: [
      '/dental-implants-jerusalem',
      '/same-day-implants',
      '/single-tooth-implant',
      '/bone-grafting',
      '/open-sinus-lift',
      '/closed-sinus-lift',
      '/implants-low-bone',
    ],
  },
  {
    title: 'שיקום הפה ואסתטיקה',
    slugs: [
      '/full-mouth-rehabilitation-jerusalem',
      '/all-on-4',
      '/all-on-6',
      '/zirconia-crowns',
      '/dental-veneers',
      '/clear-aligners',
      '/digital-dentistry',
      '/computer-guided-implants',
    ],
  },
  {
    title: 'טיפולים ונוחות המטופל',
    slugs: [
      '/deep-sedation',
      '/dental-anxiety',
      '/root-canal-treatment',
      '/wisdom-tooth-extraction',
      '/emergency-dentist-jerusalem',
      '/dental-implant-prices',
    ],
  },
  {
    title: 'המרפאה ומידע משפטי',
    slugs: [
      '/about-dr-amro',
      '/editorial-policy',
      '/insurance-jerusalem',
      '/gallery-patient-stories',
      '/articles',
      '/faq',
      '/contact',
      '/privacy',
      '/accessibility',
    ],
  },
] as const;
