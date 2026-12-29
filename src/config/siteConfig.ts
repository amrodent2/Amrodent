export interface SocialProfile {
  key: 'googleBusiness' | 'waze' | 'b144' | 'dapiZahav' | 'facebook' | 'instagram' | 'tiktok' | 'youtube';
  label: string;
  url: string | null;
  verified: boolean;
}

export const SITE_CONFIG = {
  brandEn: 'AmroDent',
  brandHe: 'עמרודנט – ד״ר עמרו',
  doctorNameHe: 'ד״ר סעדאללה עמרו',
  doctorNameEn: 'Dr. Saadallah Amro',
  doctorRoleHe: 'רופא שיניים ומייסד המרפאה',
  dentalLicense: '2138775',
  idaProfileUrl: 'https://www.ida.org.il/doctor/3732/single-doctor/',
  ministryLicenseUrl: 'https://registries.health.gov.il/Practitioners/1',
  experienceHe: '12 שנות ניסיון קליני',
  taglineHe: 'הניסיון שלנו. הביטחון שלך.',
  mottoHe: 'ידע. דיוק. אנושיות.',
  educationHe: 'הכשרות מקצועיות מתקדמות בהדסה ואוניברסיטת תל אביב — תכנון טיפולים בטכנולוגיה דיגיטלית',
  insuranceAuthorizedHe: 'מורשה לביצוע השתלות שיניים במסגרת הסדרי ביטוח מאושרים ובכפוף לתנאיהם',
  addressHe: 'עמק רפאים 43, כניסה ב׳, קומה 2, המושבה הגרמנית, ירושלים',
  entranceHe: 'כניסה ב׳, קומה 2',
  streetAddress: 'עמק רפאים 43',
  neighborhood: 'המושבה הגרמנית',
  city: 'ירושלים',
  countryCode: 'IL',
  phoneDisplay: '02-6510251',
  phoneHref: 'tel:+97226510251',
  whatsappNumber: '972528932004' as string | null,
  whatsappDisplay: '052-8932004',
  whatsappHref: 'https://wa.me/972528932004',
  brochurePdfUrl: '/assets/aistudio/AmroDent_27c6fd2a.pdf',
  postOpPdfUrl: '/assets/aistudio/AmroDent_Postoperative_Instructions_Premium_bc3e9404.pdf',
  parkingHe: 'חניה זמינה למטופלי המרפאה',
  siteUrl: 'https://www.amrodent.co.il',
  privacyUrl: 'https://amrodent.co.il/privacy',
  hoursSummaryHe: 'ימים א׳, ב׳, ד׳ וה׳ בשעות 09:00–17:00 בתיאום מראש',
  // Patient testimonial publication confirmed by Dr. Amro
  patientTestimonialsConsentConfirmed: true,
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=AmroDent+Emek+Refaim+43+Jerusalem',
  googleBusinessUrl: 'https://share.google/VlcyM4YgtVJumUrj5',
  wazeUrl:
    'https://waze.com/ul?q=AmroDent%20Emek%20Refaim%2043%20Jerusalem&navigate=yes',
  email: null as string | null,
  profiles: [
    {
      key: 'waze',
      label: 'Waze',
      url: 'https://waze.com/ul?q=AmroDent%20Emek%20Refaim%2043%20Jerusalem&navigate=yes',
      verified: true,
    },
    {
      key: 'googleBusiness',
      label: 'Google',
      url: 'https://share.google/VlcyM4YgtVJumUrj5',
      verified: true,
    },
    {
      key: 'b144',
      label: 'בזק B144',
      url: 'https://www.b144.co.il/b144_sip/businessreviews/4A1404134470655D4C160C1A4772655D4D/',
      verified: true,
    },
    {
      key: 'facebook',
      label: 'Facebook',
      url: 'https://www.facebook.com/amrodentj',
      verified: true,
    },
    {
      key: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/amrodent_jer/',
      verified: true,
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      url: 'https://www.tiktok.com/@amrodent8',
      verified: true,
    },
    {
      key: 'dapiZahav',
      label: 'דפי זהב',
      url: null,
      verified: false,
    },
    {
      key: 'youtube',
      label: 'YouTube',
      url: null,
      verified: false,
    },
  ] as SocialProfile[],
  driveFolders: {
    main: 'https://drive.google.com/drive/folders/13WydFTGzySr46eCImwEGr5KQT5riyyqb',
    portraits: 'https://drive.google.com/drive/folders/1URObOpsTYzDinB-6_p3wNstZdemp3Fvm',
    interiors: 'https://drive.google.com/drive/folders/15_15-nBXgzLHpMuZCVCVDcIqCmv4Tzqt',
    rawVideos: 'https://drive.google.com/drive/folders/1524J6OoQVkdhluveJvY-9OcL_uhgSHW1',
    webVideos: 'https://drive.google.com/drive/folders/1sK2lhsk5CNmnkS5EA2ql9ZZlD538_s3O',
  },
  tracking: {
    // Keep Google analytics and advertising scripts disabled. Meta has a separate opt-in.
    enabled: false,
    ga4Id: (typeof import.meta.env !== 'undefined' && (import.meta.env.VITE_GA4_ID as string)) || 'G-RPSBHJDSMW',
    gtmId: (typeof import.meta.env !== 'undefined' && (import.meta.env.VITE_GTM_ID as string)) || 'GTM-TGHBVSVL',
    googleAdsId: (typeof import.meta.env !== 'undefined' && (import.meta.env.VITE_GOOGLE_ADS_ID as string)) || '',
    googleAdsLeadLabel:
      (typeof import.meta.env !== 'undefined' && (import.meta.env.VITE_GOOGLE_ADS_LEAD_LABEL as string)) || '',
    googleAdsPhoneLabel:
      (typeof import.meta.env !== 'undefined' && (import.meta.env.VITE_GOOGLE_ADS_PHONE_LABEL as string)) || '',
    // Fixed, public AmroDent datasets for the opt-in homepage PageView only.
    metaPixelId: '1110310128616802',
    additionalHomepagePixelId: '2808600819519552',
  },
} as const;

export const VERIFIED_TREATMENT_OPTIONS = [
  'השתלות שיניים בירושלים',
  'שיקום הפה בירושלים',
  'השתלות שיניים ביום אחד',
  'All-on-4 / All-on-6',
  'השתלת שיניים בודדת',
  'השתלת עצם / הרמת סינוס',
  'טיפולי שיניים בסדציה עמוקה / חרדה דנטלית',
  'כתרי זירקוניה / ציפויי שיניים',
  'יישור שיניים שקוף',
  'טיפול שורש / עקירת שן בינה',
  'עזרה ראשונה / חירום דנטלי',
  'פגישת ייעוץ כללית',
] as const;

export const CALLBACK_WINDOWS = [
  'בוקר (09:00–12:00)',
  'צהריים (12:00–16:00)',
  'אחר הצהריים (16:00–19:00)',
  'בכל שעה נוחה',
] as const;

export const INSURANCE_PARTNERS = [
  {
    key: 'menora',
    nameHe: 'מנורה מבטחים',
    nameEn: 'Menora Mivtachim',
    logoSrc: '/media/insurance/menora.svg',
    logoAltHe: 'לוגו מנורה מבטחים ביטוח שיניים — הסדר במרפאת AmroDent ירושלים',
    noteHe: 'השתלות שיניים וטיפולים במסגרת הסדרי ביטוח מאושרים של מנורה מבטחים בירושלים — בכפוף לתנאי הפוליסה.',
  },
  {
    key: 'harel',
    nameHe: 'הראל',
    nameEn: 'Harel',
    logoSrc: '/media/insurance/harel.png',
    logoAltHe: 'לוגו הראל ביטוח ופיננסים — הסדר במרפאת AmroDent ירושלים',
    noteHe: 'ליווי מלא בבדיקת זכאות, הפקת מסמכים וביצוע השתלות שיניים למבוטחי הראל בירושלים בכפוף לפוליסה.',
  },
  {
    key: 'phoenix',
    nameHe: 'הפניקס',
    nameEn: 'The Phoenix',
    logoSrc: '/media/insurance/phoenix.svg',
    logoAltHe: 'לוגו הפניקס ביטוח — הסדר במרפאת AmroDent ירושלים',
    noteHe: 'ביצוע השתלות שיניים ושיקום הפה למבוטחי הפניקס בירושלים במסגרת ההסדרים המאושרים ובכפוף לתנאיהם.',
  },
] as const;

export interface PatientGuideItem {
  key: string;
  titleHe: string;
  subtitleHe: string;
  pagesLabelHe: string;
  href: string;
  relatedSlugs: string[];
}

export const PATIENT_GUIDES: PatientGuideItem[] = [
  {
    key: 'clinic-brochure',
    titleHe: 'חוברת המרפאה המלאה — AmroDent',
    subtitleHe: 'הכירו את ד״ר עמרו, הטיפולים, הטכנולוגיה הדיגיטלית והסדרי הביטוח',
    pagesLabelHe: '13 עמ׳ · PDF',
    href: '/assets/aistudio/AmroDent_27c6fd2a.pdf',
    relatedSlugs: ['/about-dr-amro', '/articles', '/insurance-jerusalem', '/contact'],
  },
  {
    key: 'pre-implant',
    titleHe: 'הנחיות למטופל לפני השתלת שיניים',
    subtitleHe: 'הכנה מסודרת לקראת יום הטיפול — תרופות, תזונה והגעה למרפאה',
    pagesLabelHe: '2 עמ׳ · PDF',
    href: '/assets/aistudio/AmroDent_Preimplant_Instructions_Premium_f436f24d.pdf',
    relatedSlugs: ['/dental-implants-jerusalem', '/same-day-implants', '/all-on-4', '/all-on-6', '/single-tooth-implant', '/bone-grafting', '/open-sinus-lift', '/closed-sinus-lift', '/implants-low-bone'],
  },
  {
    key: 'blood-tests',
    titleHe: 'הנחיות לבדיקות דם לפני השתלה',
    subtitleHe: 'פירוט הבדיקות המקדימות בהתאם למצב הרפואי והתרופות הקבועות',
    pagesLabelHe: '2 עמ׳ · PDF',
    href: '/assets/aistudio/AmroDent_Blood_Tests_33f1a77d.pdf',
    relatedSlugs: ['/dental-implants-jerusalem', '/same-day-implants', '/all-on-4', '/all-on-6', '/bone-grafting', '/open-sinus-lift', '/closed-sinus-lift', '/implants-low-bone'],
  },
  {
    key: 'post-op',
    titleHe: 'הנחיות החלמה לאחר השתלה וכירורגיה',
    subtitleHe: 'מה לעשות בימים הראשונים, מה תקין ומתי חשוב לפנות למרפאה',
    pagesLabelHe: '4 עמ׳ · PDF',
    href: '/assets/aistudio/AmroDent_Postoperative_Instructions_Premium_bc3e9404.pdf',
    relatedSlugs: ['/dental-implants-jerusalem', '/same-day-implants', '/single-tooth-implant', '/bone-grafting', '/open-sinus-lift', '/closed-sinus-lift', '/wisdom-tooth-extraction'],
  },
  {
    key: 'surgical-guide',
    titleHe: 'השתלת שיניים מונחית מחשב — סד כירורגי',
    subtitleHe: 'מהסריקה הדיגיטלית ותכנון ה-CT ועד הדפסת הסד המותאם אישית',
    pagesLabelHe: '4 עמ׳ · PDF',
    href: '/assets/aistudio/Amrodent-surgical_guide__f00ba39b.pdf',
    relatedSlugs: ['/computer-guided-implants', '/digital-dentistry', '/dental-implants-jerusalem', '/all-on-4', '/all-on-6'],
  },
  {
    key: 'fixed-teeth-materials',
    titleHe: 'שיניים קבועות על שתלים — חומרים ומבנה',
    subtitleHe: 'השוואה ברורה בין חרסינה על מתכת, זירקוניה ובר טיטניום (מוברג/מודבק)',
    pagesLabelHe: '8 עמ׳ · PDF',
    href: '/assets/aistudio/______-_________2e05e1a4.pdf',
    relatedSlugs: ['/full-mouth-rehabilitation-jerusalem', '/all-on-4', '/all-on-6', '/zirconia-crowns', '/dental-implant-prices'],
  },
  {
    key: 'deep-sedation',
    titleHe: 'מדריך לטיפולי שיניים בסדציה עמוקה',
    subtitleHe: 'היערכות, בטיחות, ניטור רפואי והתאוששות בליווי רופא מרדים',
    pagesLabelHe: '8 עמ׳ · PDF',
    href: '/assets/aistudio/AmroDent_Deep_Sedation_Premium_bc26915d.pdf',
    relatedSlugs: ['/deep-sedation', '/dental-anxiety', '/same-day-implants', '/all-on-4', '/all-on-6'],
  },
];

export const JERUSALEM_AREAS_NOTE =
  'המרפאה ממוקמת בכתובת עמק רפאים 43 במושבה הגרמנית בירושלים, ומשרתת מטופלים מרחבי ירושלים והסביבה — בהם רחביה, טלביה, בקעה, קטמון, ארנונה, תלפיות, גילה, הר חומה, מלחה, בית הכרם, קריית יובל, רמות, מבשרת ציון ומעלה אדומים.';
