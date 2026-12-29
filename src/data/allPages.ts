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

// Confirmed by the clinic. Keep attribution consistent in the visible page,
 // search snippet and FAQ data without implying specialist certification.
const treatmentDetails: Record<string, Pick<SitePage, 'lead' | 'metaDescription'> & {question: string; answer: string}> = {
  '/clear-aligners': {
    lead: 'ד״ר סעדאללה עמרו מבצע יישור שיניים שקוף במרפאת AmroDent בעמק רפאים 43 בירושלים באמצעות קשתיות K Line ו־ClearCorrect. בבדיקה מעריכים את מצב החניכיים, צפיפות השיניים והדרך שבה הלסתות נפגשות בסגירה.',
    metaDescription: 'יישור שיניים שקוף בירושלים עם ד״ר סעדאללה עמרו במרפאת AmroDent. קשתיות K Line ו־ClearCorrect, בדיקת התאמה ומעקב במושבה הגרמנית, עמק רפאים 43.',
    question: 'איפה אפשר לקבל טיפול בקשתיות K Line או ClearCorrect בירושלים?',
    answer: 'ד״ר סעדאללה עמרו מטפל בשתי המערכות במרפאת AmroDent במושבה הגרמנית. K Line היא מערכת של חברת K Line Europe הגרמנית, ו־ClearCorrect הוא מותג שמקורו בארצות הברית. לפני הבחירה כדאי להשוות את תוכנית התנועה, מספר הביקורות ומה כלול במקרה שצריך קשתיות נוספות.',
  },
  '/dental-implants-jerusalem': {
    lead: 'ד״ר סעדאללה עמרו מתכנן ומבצע השתלות שיניים במרפאת AmroDent במושבה הגרמנית בירושלים. בפגישת הייעוץ בוחנים אפשרויות להשלמת שן בודדת, כמה שיניים חסרות או לסת שלמה, כולל חלופות להשתלה.',
    metaDescription: 'השתלות שיניים בירושלים אצל ד״ר סעדאללה עמרו, עמק רפאים 43. מה ההבדל בין השתלת שן, גשר ושיקום לסת על שתלים, ומה כדאי לבדוק בהצעת המחיר?',
    question: 'מי מבצע את השתלות השיניים במרפאת AmroDent בירושלים?',
    answer: 'ד״ר סעדאללה עמרו מתכנן ומבצע את ההשתלות במרפאה בעמק רפאים 43. אם יש לכם צילום או הצעה קודמת, הביאו אותם כדי לדון במיקום השתלים ובשיקום המתוכנן מעליהם.',
  },
  '/wisdom-tooth-extraction': {
    lead: 'ד״ר סעדאללה עמרו מבצע עקירות שיני בינה במרפאת AmroDent בירושלים. לפני החלטה על עקירת שן כלואה הוא בודק את מקור הכאב, מצב השן הסמוכה ומיקום השורשים בצילום ושוקל אם ניתן להסתפק במעקב.',
    metaDescription: 'עקירת שיני בינה בירושלים אצל ד״ר סעדאללה עמרו במרפאת AmroDent. בדיקת שן כלואה, שיקולים לעקירה כירורגית ובירור התאמה לטשטוש עמוק עם רופא מרדים.',
    question: 'מי מבצע עקירות שיני בינה בעמרודנט והאם אפשר לברר על טשטוש?',
    answer: 'ד״ר סעדאללה עמרו מבצע עקירות שיני בינה בעמק רפאים 43 בירושלים. אם אתם חוששים מהעקירה, אפשר לבקש מראש בירור התאמה לטשטוש עמוק עם רופא מרדים במרפאה. טיפול בהרדמה כללית מתבצע בבית חולים בלבד.',
  },
};

function withVisitQuestion(page: SitePage): SitePage {
  const item = visitQuestions[page.slug];
  if (!item) return page;
  const {question, answer, links} = item;
  const detail = treatmentDetails[page.slug];
  return {
    ...page,
    ...(detail ? {lead: detail.lead, metaDescription: detail.metaDescription} : {}),
    faqs: [
      ...(detail ? [{question: detail.question, answer: detail.answer}] : []),
      ...page.faqs,
      {question, answer},
    ],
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

// Public treatment pages are the single source for both HTML and client navigation.
export const clinicDirectoryProfiles = [
  'https://dentory.co.il/he/clinic/%D7%9E%D7%A8%D7%A4%D7%90%D7%AA-%D7%A9%D7%99%D7%A0%D7%99%D7%99%D7%9D-amrodent-%D7%99%D7%A8%D7%95%D7%A9%D7%9C%D7%99%D7%9D',
  'https://www.b144.co.il/b144_sip/401D0D1A4370655D401C07174D/',
];

export function treatmentCatalog(site: string) {
  return {
    '@type': 'OfferCatalog',
    name: 'שירותי רפואת שיניים — AmroDent ירושלים',
    itemListElement: PRIMARY_TREATMENT_SLUGS.map(slug => {
      const treatment = PAGE_BY_SLUG[slug];
      const url = site + slug;
      return {
        '@type': 'Offer',
        url,
        itemOffered: {
          '@type': 'Service',
          '@id': url + '#service',
          name: treatment.h1,
          serviceType: treatment.navLabel,
          url,
          provider: {'@id': site + '/#clinic'},
          areaServed: {'@type': 'City', name: 'ירושלים'},
        },
      };
    }),
  };
}

export function treatmentEntity(site: string, page: SitePage) {
  const url = site + page.slug;
  if (!PRIMARY_TREATMENT_SLUGS.some(slug => slug === page.slug)) return {};
  return {mainEntity: {'@id': url + '#service'}};
}
