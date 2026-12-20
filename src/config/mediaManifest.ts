export interface GalleryMediaItem {
  id: string;
  titleHe: string;
  captionHe: string;
  category: 'reception' | 'operatory' | 'digital' | 'consultation' | 'doctor';
  localAuthenticSrc: string;
  previewFallbackSrc: string;
  altHe: string;
  driveFolderKey: 'portraits' | 'interiors' | 'main';
  aspect: '16/9' | '4/3' | '3/4' | '1/1';
}

export interface VideoMediaItem {
  id: string;
  titleHe: string;
  subtitleHe: string;
  descriptionHe: string;
  localSrc: string;
  posterSrc: string;
  expectedFileName: string;
  requiresConsent?: boolean;
  consentNoteHe?: string;
  chaptersHe: string[];
  uploadDate?: string;
  durationSec?: number;
  orientation?: 'landscape' | 'portrait';
}

// 100% authentic clinic photography imported directly from AmroDent's official Google Drive folders
// and optimized locally inside /public/media/images/ (max 1800px, progressive JPEG).
export const PREVIEW_IMAGES = {
  reception: '/media/images/clinic-12.jpg',
  operatory: '/media/images/clinic-4.jpg',
  digitalScanner: '/media/images/clinic-6.jpg',
  consultation: '/media/images/clinic-1.jpg',
  zirconiaMacro: '/media/images/clinic-7.jpg',
  exterior: '/media/images/clinic-9.jpg',
} as const;

export const OFFICIAL_LOGO = {
  fullPngSrc: '/media/brand/amrodent-logo-official.png?v=2',
  fullLightPngSrc: '/media/brand/amrodent-logo-official-light.png?v=2',
  markPngSrc: '/media/brand/amrodent-mark-official.png?v=2',
  markLightPngSrc: '/media/brand/amrodent-mark-official-light.png?v=2',
  sourcePdf: 'AmroDent_27c6fd2a.pdf',
  altHe: 'לוגו רשמי — AmroDent עמרודנט, ד״ר עמרו, המושבה הגרמנית ירושלים',
} as const;

export const BRAND_VISUALS = {
  signature: '/media/brand/dr-amro-signature.png?v=2',
  signatureLight: '/media/brand/dr-amro-signature-light.png?v=2',
  wireframeTooth: '/media/brand/wireframe-tooth.jpg',
  wireframeSmile: '/media/brand/wireframe-smile.jpg',
  wireframeSideGlow: '/media/brand/wireframe-side-glow.jpg',
  postopKit: '/media/brand/postop-kit.jpg',
  germanColonyBackdrop: '/media/brand/german-colony-jerusalem.jpg',
  illustrations: {
    singleImplant: '/media/brand/illus-single-implant.jpg',
    sinusOpen: '/media/brand/illus-sinus-open.jpg',
    sinusClosed: '/media/brand/illus-sinus-closed.jpg',
    boneGraft: '/media/brand/illus-bone-graft.jpg',
    allOn4: '/media/brand/illus-all-on-4.jpg',
    allOn6: '/media/brand/illus-all-on-6.jpg',
    sameDay: '/media/brand/illus-same-day.jpg',
    scanner: '/media/brand/illus-scanner.jpg',
    planning3d: '/media/brand/illus-3d-planning.jpg',
    cadcam: '/media/brand/illus-cadcam.jpg',
    veneers: '/media/brand/illus-veneers.jpg',
    zirconia: '/media/brand/illus-zirconia.jpg',
    screwRetained: '/media/brand/illus-screw-retained.jpg',
    titaniumBar: '/media/brand/illus-titanium-bar.jpg',
    sedation: '/media/brand/illus-sedation.jpg',
    clearAligners: '/media/brand/illus-clear-aligners.jpg',
  },
} as const;

export const DOCTOR_PORTRAIT = {
  // User-supplied true transparent PNG cutout of Dr. Amro smiling with arms crossed
  heroTransparentCutout: '/assets/aistudio/617246DE-7ECA-4738-A333-E296FC8628A4_b3de77e9.png',
  // Brand-new AI-enhanced warm bronze editorial smiling portrait
  editorialHero: '/media/brand/dr-amro-editorial-hero.jpg',
  // Retouched real smiling cutout on seamless deep obsidian (#141210)
  heroCutoutDark: '/media/brand/dr-amro-smiling-hero.jpg',
  // Retouched real smiling cutout on seamless warm champagne-ivory (#EFE9DE) for About / Inner pages
  ivoryCutout: '/media/brand/dr-amro-smiling-ivory.jpg',
  // Authoritative smiling portrait backup
  localAuthenticSrc: '/media/images/dr-amro-portrait-2.jpg',
  // Original smiling portrait backup
  smilingSrc: '/media/images/dr-amro-portrait-2.jpg',
  // Editorial profile portrait
  profileSrc: '/media/images/dr-amro-portrait-1.jpg',
  // Clinical portrait holding surgical loupes
  loupesSrc: '/media/images/dr-amro-portrait-5.jpg',
  // Full operatory portrait
  operatorySrc: '/media/images/dr-amro-portrait-7.jpg',
  altHe: 'ד״ר סעדאללה עמרו במרפאת AmroDent במושבה הגרמנית בירושלים',
  captionHe: 'ד״ר סעדאללה עמרו — מנהל רפואי במרפאת AmroDent, עמק רפאים 43, ירושלים',
  expectedFileName: 'public/media/images/dr-amro-portrait-2.jpg',
} as const;

export interface BeforeAfterCase {
  id: string;
  titleHe: string;
  categoryHe: string;
  summaryHe: string;
  src: string;
  altHe: string;
  featured?: boolean;
}

export const BEFORE_AFTER_CASES: BeforeAfterCase[] = [
  {
    id: 'ba-full-arch-1',
    titleHe: 'שיקום הפה וחיוך מלא על גבי שתלים',
    categoryHe: 'שיקום מלא והשתלות',
    summaryHe: 'שחזור מלא של תפקוד הלעיסה ואסתטיקת החיוך לאחר תכנון דיגיטלי מוקפד.',
    src: '/media/cases/ba-full-arch-1.jpg',
    altHe: 'תוצאת לפני ואחרי — שיקום פה מלא במרפאת AmroDent',
    featured: true,
  },
  {
    id: 'ba-veneers-woman',
    titleHe: 'ציפויי חרסינה וסגירת מרווחים',
    categoryHe: 'אסתטיקה דנטלית',
    summaryHe: 'הרמוניה טבעית בצורת השיניים ובגוון תוך שמירה על מראה עדין ומאוזן.',
    src: '/media/cases/ba-veneers-woman.jpg',
    altHe: 'תוצאת לפני ואחרי — ציפויי חרסינה וסגירת מרווחים במרפאת AmroDent',
  },
  {
    id: 'ba-rehab-man',
    titleHe: 'שיקום לסת שלמה ואיזון סגר',
    categoryHe: 'שיקום הפה המלא',
    summaryHe: 'מהפך תפקודי ואסתטי מלא לאחר תכנון דיגיטלי תלת-ממדי קפדני.',
    src: '/media/cases/ba-rehab-man.jpg',
    altHe: 'תוצאת לפני ואחרי — שיקום לסת שלמה במרפאת AmroDent בירושלים',
  },
  {
    id: 'ba-aesthetics-man',
    titleHe: 'אסתטיקת חיוך ושחזור טבעי',
    categoryHe: 'עיצוב חיוך',
    summaryHe: 'שדרוג עדין ומדויק של קו החיוך, השקיפות וגוון השיניים הטבעי.',
    src: '/media/cases/ba-aesthetics-man.jpg',
    altHe: 'תוצאת לפני ואחרי — עיצוב חיוך טבעי במרפאת AmroDent',
  },
  {
    id: 'ba-aesthetics-woman',
    titleHe: 'הבהרה, ציפויים ואסתטיקה קדמית',
    categoryHe: 'ציפויי חרסינה',
    summaryHe: 'תוצאה טבעית, בהירה ונקייה המותאמת במדויק למבנה הפנים והשפתיים.',
    src: '/media/cases/ba-aesthetics-woman.jpg',
    altHe: 'תוצאת לפני ואחרי — אסתטיקה קדמית וציפויי חרסינה במרפאת AmroDent',
  },
];

export const CLINIC_POSTERS = {
  planning: {
    src: '/media/cases/poster-planning.jpg',
    altHe: 'פוסטר רשמי AmroDent — הדיוק מתחיל בתכנון תלת-ממדי',
    titleHe: 'הדיוק מתחיל בתכנון',
  },
  complex: {
    src: '/media/cases/poster-complex.jpg',
    altHe: 'פוסטר רשמי AmroDent — גם במקרים מורכבים',
    titleHe: 'גם במקרים מורכבים',
  },
  experience: {
    src: '/media/cases/poster-experience.jpg',
    altHe: 'פוסטר רשמי AmroDent — ניסיון שעומד לרשותכם',
    titleHe: 'ניסיון שעומד לרשותכם',
  },
} as const;

export const CLINIC_GALLERY: GalleryMediaItem[] = [
  {
    id: 'reception-wide',
    titleHe: 'אזור הקבלה וההמתנה',
    captionHe: 'עמדת קבלה מעוצבת בגווני שמפניה ונחושת וחדר ייעוץ שקוף במושבה הגרמנית.',
    category: 'reception',
    localAuthenticSrc: '/media/images/clinic-12.jpg',
    previewFallbackSrc: '/media/images/clinic-12.jpg',
    altHe: 'חלל הקבלה, פינת ההמתנה והלוגו הרשמי של מרפאת השיניים AmroDent בירושלים',
    driveFolderKey: 'interiors',
    aspect: '16/9',
  },
  {
    id: 'operatory-main',
    titleHe: 'חדר הטיפולים המרכזי והסריקה הדיגיטלית',
    captionHe: 'חדר טיפולים מואר ומרווח עם סורק תוך-פומי דיגיטלי ונוף ירוק מהמושבה הגרמנית.',
    category: 'operatory',
    localAuthenticSrc: '/media/images/clinic-4.jpg',
    previewFallbackSrc: '/media/images/clinic-4.jpg',
    altHe: 'חדר הטיפולים הראשי להשתלות שיניים ועמדת סריקה דיגיטלית במרפאת AmroDent',
    driveFolderKey: 'interiors',
    aspect: '4/3',
  },
  {
    id: 'consultation-glass',
    titleHe: 'חדר הייעוץ האישי',
    captionHe: 'שיחות אבחון ותכנון פרטיות באווירה שקטה מאחורי קיר זכוכית אקוסטי.',
    category: 'consultation',
    localAuthenticSrc: '/media/images/clinic-1.jpg',
    previewFallbackSrc: '/media/images/clinic-1.jpg',
    altHe: 'חדר ייעוץ אישי עם קיר זכוכית והלוגו של מרפאת AmroDent ירושלים',
    driveFolderKey: 'interiors',
    aspect: '4/3',
  },
  {
    id: 'reception-lounge',
    titleHe: 'פינת המתנה ואירוח',
    captionHe: 'כורסאות נוחות, שתייה חמה ואווירה שלווה המפיגה מתח לפני הפגישה.',
    category: 'reception',
    localAuthenticSrc: '/media/images/clinic-9.jpg',
    previewFallbackSrc: '/media/images/clinic-9.jpg',
    altHe: 'פינת ההמתנה ודלפק הקבלה במרפאת AmroDent בעמק רפאים 43',
    driveFolderKey: 'interiors',
    aspect: '4/3',
  },
  {
    id: 'digital-station',
    titleHe: 'עמדת תכנון ואבחון דיגיטלי',
    captionHe: 'תכנון מדויק על גבי צילומי הדמיה ומודלים דיגיטליים לפני כל טיפול.',
    category: 'digital',
    localAuthenticSrc: '/media/images/clinic-6.jpg',
    previewFallbackSrc: '/media/images/clinic-6.jpg',
    altHe: 'עמדת עבודה ותכנון דיגיטלי במרפאת AmroDent ירושלים',
    driveFolderKey: 'interiors',
    aspect: '4/3',
  },
  {
    id: 'operatory-secondary',
    titleHe: 'חדר טיפולים נוסף',
    captionHe: 'חלל טיפולים סטרילי, נקי ומואר המותאם לטיפולים שיקומיים וכירורגיים.',
    category: 'operatory',
    localAuthenticSrc: '/media/images/clinic-7.jpg',
    previewFallbackSrc: '/media/images/clinic-7.jpg',
    altHe: 'חדר טיפולים מואר נוסף במרפאת AmroDent בירושלים',
    driveFolderKey: 'interiors',
    aspect: '4/3',
  },
  {
    id: 'consultation-view',
    titleHe: 'מבט מחדר הייעוץ לחלל המרפאה',
    captionHe: 'תחושת פתיחות, סדר וניקיון בכל פינה במרפאה.',
    category: 'consultation',
    localAuthenticSrc: '/media/images/clinic-8.jpg',
    previewFallbackSrc: '/media/images/clinic-8.jpg',
    altHe: 'מבט פנורמי מחדר הייעוץ של מרפאת AmroDent לעבר חלל הקבלה',
    driveFolderKey: 'interiors',
    aspect: '4/3',
  },
  {
    id: 'operatory-surgical',
    titleHe: 'עמדת כירורגיה והשתלות',
    captionHe: 'סביבה מבוקרת ומאובזרת להליכי השתלות שיניים, השתלת עצם ושיקום הפה.',
    category: 'operatory',
    localAuthenticSrc: '/media/images/clinic-5.jpg',
    previewFallbackSrc: '/media/images/clinic-5.jpg',
    altHe: 'עמדת השתלות וכירורגיה במרפאת AmroDent ירושלים',
    driveFolderKey: 'interiors',
    aspect: '4/3',
  },
  {
    id: 'dr-amro-loupes',
    titleHe: 'ד״ר סעדאללה עמרו',
    captionHe: 'עבודה קלינית מדויקת בהגדלה אופטית וניסיון של כ-12 שנה ברפואת שיניים.',
    category: 'doctor',
    localAuthenticSrc: '/media/images/dr-amro-portrait-5.jpg',
    previewFallbackSrc: '/media/images/dr-amro-portrait-5.jpg',
    altHe: 'ד״ר סעדאללה עמרו עם לופות הגדלה במרפאת AmroDent במושבה הגרמנית',
    driveFolderKey: 'portraits',
    aspect: '3/4',
  },
];

export const CLINIC_VIDEOS: Record<string, VideoMediaItem> = {
  clinicPromo: {
    id: 'clinic-promo',
    titleHe: 'סרטון תדמית — מרפאת AmroDent',
    subtitleHe: 'סיור מצולם במרפאה במושבה הגרמנית',
    descriptionHe:
      'היכרות עם חלל המרפאה, סביבת הטיפול, התכנון הדיגיטלי והגישה האישית של ד״ר סעדאללה עמרו והצוות בכתובת עמק רפאים 43 בירושלים.',
    localSrc: '/media/videos/clinic-promo-secondary.mp4',
    posterSrc: '/media/videos/clinic-promo-secondary-poster.jpg',
    expectedFileName: 'public/media/videos/clinic-promo-secondary.mp4',
    durationSec: 73,
    orientation: 'landscape',
    chaptersHe: ['הגעה לעמק רפאים 43', 'חדר הייעוץ והאבחון', 'סביבת הטיפולים והסטריליזציה', 'תכנון דיגיטלי ושיקום הפה'],
  },
  dentalImplants: {
    id: 'dental-implants',
    titleHe: 'השתלות שיניים במרפאת AmroDent',
    subtitleHe: 'סרטון קליני מאת המרפאה',
    descriptionHe:
      'סקירה בהירה של שלבי השתלת השיניים, בדיקת נפח העצם, האבחון התלת-ממדי והתאמת תוכנית השיקום הקבועה לכל מטופל.',
    localSrc: '/media/videos/dental-implants.mp4',
    posterSrc: '/media/videos/dental-implants-poster.jpg',
    expectedFileName: 'public/media/videos/dental-implants.mp4',
    durationSec: 28,
    orientation: 'portrait',
    chaptersHe: ['אבחון צילומי CT', 'תכנון עמדת השתל', 'שלב הריפוי והשיקום'],
  },
  drAmroInterview: {
    id: 'dr-amro-interview',
    titleHe: 'ריאיון עם ד״ר סעדאללה עמרו',
    subtitleHe: 'פילוסופיית טיפול, ניסיון וליווי אישי',
    descriptionHe:
      'שיחה ישירה עם ד״ר עמרו על החשיבות של אבחון יסודי, הצגת חלופות הטיפול בשקיפות מלאה ויצירת חוויית טיפול רגועה ובטוחה.',
    localSrc: '/media/videos/dr-amro-interview.mp4',
    posterSrc: '/media/videos/dr-amro-interview-poster.jpg',
    expectedFileName: 'public/media/videos/dr-amro-interview.mp4',
    durationSec: 56,
    orientation: 'portrait',
    chaptersHe: ['כ-12 שנות ניסיון קליני', 'הגישה למטופלים עם חשש מטיפול', 'תיאום ציפיות ותכנון ארוך טווח'],
  },
  doctorAdditional: {
    id: 'doctor-video-additional',
    titleHe: 'סרטון מקצועי — ד״ר סעדאללה עמרו',
    subtitleHe: 'הסבר אישי למטופלים',
    descriptionHe:
      'סרטון הדרכה נוסף מאת ד״ר סעדאללה עמרו על שיקום הפה, השתלות שיניים והכנה לפגישת הייעוץ הראשונה.',
    localSrc: '/media/videos/dr-amro-secondary.mp4',
    posterSrc: '/media/videos/dr-amro-secondary-poster.jpg',
    expectedFileName: 'public/media/videos/dr-amro-secondary.mp4',
    durationSec: 56,
    orientation: 'portrait',
    chaptersHe: ['הכנה לבדיקה', 'שאלות שחשוב לשאול בייעוץ'],
  },
  testimonialOfir: {
    id: 'testimonial-ofir-biton',
    titleHe: 'סיפור מטופל — אופיר ביטון',
    subtitleHe: 'עדות מצולמת · מרפאת AmroDent ירושלים',
    descriptionHe:
      'אופיר ביטון משתף בחוויית הטיפול האישית שלו במרפאת AmroDent במושבה הגרמנית, מהפגישה הראשונה ועד תום השיקום.',
    localSrc: '/media/videos/testimonial-ofir-biton.mp4',
    posterSrc: '/media/videos/testimonial-ofir-biton-poster.jpg',
    expectedFileName: 'public/media/videos/testimonial-ofir-biton.mp4',
    durationSec: 61,
    orientation: 'portrait',
    requiresConsent: true,
    consentNoteHe:
      'בהתאם לכללי האתיקה הרפואית והפרטיות, סרטון זה מוצג באישור המטופל.',
    chaptersHe: ['הרקע לפני הטיפול', 'מהלך השיקום במרפאה', 'תחושת המטופל לאחר הטיפול'],
  },
};
