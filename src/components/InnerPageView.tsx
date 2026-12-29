import {ConsentBanner} from './ConsentBanner';
import {ResponsiveImage} from './ResponsiveImage';
import {ArrowLeft, ChevronLeft, Download, MapPin, Phone, Car, MessageCircle, ShieldCheck} from 'lucide-react';
import {SitePage} from '../data/types';
import {PAGE_BY_SLUG} from '../data/allPages';
import {BRAND_VISUALS, CLINIC_VIDEOS, DOCTOR_PORTRAIT, PREVIEW_IMAGES} from '../config/mediaManifest';
import {INSURANCE_PARTNERS, PATIENT_GUIDES, SITE_CONFIG, JERUSALEM_AREAS_NOTE} from '../config/siteConfig';
import {ClinicMediaImage} from './ClinicMediaImage';
import {ClinicVideoPlayer} from './ClinicVideoPlayer';
import {GalleryLightbox} from './GalleryLightbox';
import {FaqAccordion} from './FaqAccordion';
import {AppointmentForm} from './AppointmentForm';
import {SocialLinksBar} from './SocialLinksBar';
import {trackNonPiiEvent} from '../lib/analytics';

interface InnerPageViewProps {
  page: SitePage;
  onNavigate: (slug: string) => void;
  onBookClick: () => void;
}

const patientLinks: Record<string, [string, string][]> = {
  "/about-dr-amro": [
    [
      "/dental-implants-jerusalem",
      "חסרות שיניים? אפשרויות להשתלה"
    ],
    [
      "/full-mouth-rehabilitation-jerusalem",
      "בדיקת תוכנית לשיקום הפה"
    ],
    [
      "/clear-aligners",
      "בדיקת התאמה לקשתיות שקופות"
    ],
    [
      "/wisdom-tooth-extraction",
      "בירור לפני עקירת שן בינה"
    ],
    [
      "/deep-sedation",
      "טשטוש עמוק עם רופא מרדים"
    ]
  ],
  "/dental-implants-jerusalem": [
    [
      "/single-tooth-implant",
      "חסרה לי שן אחת – מהן האפשרויות?"
    ],
    [
      "/implants-low-bone",
      "אמרו לי שאין מספיק עצם"
    ],
    [
      "/dental-implant-prices",
      "איך משווים הצעות מחיר להשתלה?"
    ]
  ],
  "/full-mouth-rehabilitation-jerusalem": [
    [
      "/dental-implants-jerusalem",
      "מתי בוחנים גשר על גבי שתלים?"
    ],
    [
      "/all-on-4",
      "שיקום לסת על ארבעה שתלים"
    ],
    [
      "/all-on-6",
      "שיקום לסת על שישה שתלים"
    ]
  ],
  "/wisdom-tooth-extraction": [
    [
      "/emergency-dentist-jerusalem",
      "כאב או נפיחות – מתי לפנות בדחיפות?"
    ],
    [
      "/deep-sedation",
      "האם אפשר לשקול טשטוש לקראת עקירה?"
    ]
  ],
  "/deep-sedation": [
    [
      "/dental-anxiety",
      "איך מתמודדים עם חשש מטיפול שיניים?"
    ],
    [
      "/wisdom-tooth-extraction",
      "מה בודקים לפני עקירת שן בינה?"
    ],
    [
      "/dental-implants-jerusalem",
      "תכנון השתלות שיניים"
    ]
  ],
  "/clear-aligners": [
    [
      "/digital-dentistry",
      "מה מראה סריקה דיגיטלית?"
    ],
    [
      "/about-dr-amro",
      "היכרות עם ד״ר עמרו"
    ]
  ]
};

type VisitGuide = {
  heading: string;
  summary: string;
  questions: string[];
  reference?: [string, string];
};

const visitGuides: Record<string, VisitGuide> = {
  '/dental-implants-jerusalem': {
    heading: 'איך משווים בין שתי תוכניות להשתלת שיניים בירושלים?',
    summary: 'בפגישת הייעוץ בעמרודנט אפשר לעבור על הצעה שכבר קיבלתם. למשל, בהצעה להשלמת שלוש שיניים סמוכות, מספר השיניים בגשר ומספר השתלים שתומכים בו הם שני נתונים שונים. בקשו לראות את שניהם בכתב.',
    questions: [
      'מי מבצע את ההשתלה ומי מתכנן ומרכיב את הגשר או הכתר?',
      'מה יהיה בפה בזמן ההחלמה והאם השיקום הזמני כלול במחיר?',
      'מה העלות הכוללת עם המבנים והשיקום הקבוע, ואילו ביקורות כלולות לאחר המסירה?',
    ],
  },
  '/clear-aligners': {
    heading: 'מה כלול בתוכנית ליישור שיניים שקוף בירושלים?',
    summary: 'במרפאת AmroDent במושבה הגרמנית אפשר לברר התאמה לקשתיות שקופות ולתכנן את ביקורי המעקב. כשמשווים הצעות, כדאי לברר מה קורה גם אחרי שמסיימים את סדרת הקשתיות הראשונה.',
    questions: [
      'מי מתכנן את תנועת השיניים ומי בודק את ההתקדמות במרפאה בירושלים?',
      'אם צריך סריקה חוזרת או סדרת קשתיות נוספת, מה כלול בתשלום?',
      'איזה קיבוע מתוכנן בסיום היישור ומה מחיר החלפה במקרה של אובדן?',
    ],
    reference: ['https://aaoinfo.org/treatments/aligners/', 'קשתיות שקופות באתר האיגוד האמריקאי לאורתודונטיה (AAO)'],
  },
  '/wisdom-tooth-extraction': {
    heading: 'איך מתכננים עקירת שן בינה כלואה בירושלים?',
    summary: 'כשתקבעו בדיקה בעמרודנט, ציינו אם יש לכם הפניה וצילום ומתי בוצע הצילום. אם ההפניה היא לשתי שיניים, בקשו הסבר נפרד לכל שן על אפשרות המעקב, סוג העקירה והמחיר.',
    questions: [
      'מי יבצע את העקירה והאם נדרשת הפניה לכירורג פה ולסת?',
      'האם המחיר כולל ביקורת והוצאת תפרים אם תידרש?',
      'כמה זמן כדאי לשריין להתאוששות ולמי פונים אם הכאב מחמיר אחרי שחוזרים הביתה?',
    ],
    reference: ['https://www.nhs.uk/tests-and-treatments/wisdom-tooth-removal/', 'מדריך NHS לעקירת שיני בינה ולהחלמה'],
  },
  '/deep-sedation': {
    heading: 'איפה עושים טיפולי שיניים בטשטוש עמוק עם רופא מרדים בירושלים?',
    summary: 'במרפאת AmroDent בעמק רפאים 43 בירושלים ניתן לקבל טיפול שיניים בטשטוש עמוק (סדציה עמוקה) עם רופא מרדים, בכפוף לבדיקת התאמה. אם בהפניה מצוינת הרדמה כללית, הטיפול מתקיים בבית חולים בלבד.',
    questions: [
      'מי רופא השיניים המטפל ומי הרופא המרדים שילווה אותי?',
      'מה צריך להעביר להערכת המרדים ומתי אקבל הנחיות אישיות בכתב לגבי צום ותרופות?',
      'האם שכר המרדים מופיע בנפרד בהצעה, וכמה זמן יש לשריין להתאוששות ולתיאום מלווה?',
    ],
    reference: ['https://madeforthismoment.asahq.org/anesthesia-101/types-of-anesthesia/ivmonitored-sedation/', 'הסבר על דרגות טשטוש מאיגוד הרופאים המרדימים האמריקאי (ASA)'],
  },
};

function ConsultationGuide({guide}: {guide: VisitGuide}) {
  return (
    <section aria-labelledby="visit-heading" className="rounded-2xl border border-[#D8CEBE] bg-[#FAF8F4] p-5 md:p-8 space-y-5">
      <h2 id="visit-heading" className="font-display text-2xl md:text-3xl text-[#141210]">{guide.heading}</h2>
      <p className="leading-[1.85]">{guide.summary}</p>
      <fieldset className="space-y-3">
        <legend className="font-medium">סמנו את השאלות שתרצו לשאול בפגישה</legend>
        {guide.questions.map(question => (
          <label key={question} className="flex items-start gap-3 cursor-pointer leading-relaxed py-1">
            <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#815033]" />
            <span>{question}</span>
          </label>
        ))}
      </fieldset>
      <p className="text-sm text-[#5F584E]">הסימון זמני. אפשר לשמור צילום מסך לקראת הביקור.</p>
      <div className="border-t border-[#D8CEBE] pt-4 space-y-2 text-sm leading-relaxed">
        <p>מרפאת AmroDent בניהול <a className="underline underline-offset-4" href="/about-dr-amro">ד״ר סעדאללה עמרו</a> · עמק רפאים 43, כניסה ב׳, קומה 2, ירושלים</p>
        <p><a className="underline underline-offset-4" href="/contact">הוראות הגעה וחניה</a> · לתיאום <a dir="ltr" className="underline underline-offset-4" href={SITE_CONFIG.phoneHref}>02-6510251</a></p>
        {guide.reference && <p><a className="underline underline-offset-4" href={guide.reference[0]} target="_blank" rel="noopener noreferrer">{guide.reference[1]} (באנגלית)</a></p>}
      </div>
    </section>
  );
}

export function InnerPageView({page, onNavigate, onBookClick}: InnerPageViewProps) {
  function go(e: React.MouseEvent<HTMLAnchorElement>, slug: string) {
    e.preventDefault();
    onNavigate(slug);
  }

  const TREATMENT_HERO_MAP: Record<string, string> = {
    '/about-dr-amro': DOCTOR_PORTRAIT.ivoryCutout,
    '/dental-implants-jerusalem': BRAND_VISUALS.illustrations.singleImplant,
    '/single-tooth-implant': BRAND_VISUALS.illustrations.singleImplant,
    '/full-mouth-rehabilitation-jerusalem': BRAND_VISUALS.illustrations.allOn6,
    '/all-on-6': BRAND_VISUALS.illustrations.allOn6,
    '/all-on-4': BRAND_VISUALS.illustrations.allOn4,
    '/same-day-implants': BRAND_VISUALS.illustrations.sameDay,
    '/bone-grafting': BRAND_VISUALS.illustrations.boneGraft,
    '/open-sinus-lift': BRAND_VISUALS.illustrations.sinusOpen,
    '/closed-sinus-lift': BRAND_VISUALS.illustrations.sinusClosed,
    '/implants-low-bone': BRAND_VISUALS.illustrations.boneGraft,
    '/deep-sedation': BRAND_VISUALS.illustrations.sedation,
    '/dental-anxiety': BRAND_VISUALS.illustrations.sedation,
    '/digital-dentistry': BRAND_VISUALS.illustrations.scanner,
    '/computer-guided-implants': BRAND_VISUALS.illustrations.planning3d,
    '/zirconia-crowns': BRAND_VISUALS.illustrations.zirconia,
    '/dental-veneers': BRAND_VISUALS.illustrations.veneers,
    '/clear-aligners': BRAND_VISUALS.illustrations.clearAligners,
  };
  const TREATMENT_DIAGRAM_SLUGS = new Set([
    '/dental-implants-jerusalem',
    '/single-tooth-implant',
    '/full-mouth-rehabilitation-jerusalem',
    '/all-on-6',
    '/all-on-4',
    '/same-day-implants',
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
  ]);
  const isTreatmentDiagram = TREATMENT_DIAGRAM_SLUGS.has(page.slug);
  const isFullPhotoDiagram =
    page.slug === '/dental-implants-jerusalem' ||
    page.slug === '/single-tooth-implant' ||
    page.slug === '/deep-sedation' ||
    page.slug === '/dental-anxiety' ||
    page.slug === '/clear-aligners';
  const heroFallback =
    TREATMENT_HERO_MAP[page.slug] ||
    PREVIEW_IMAGES[page.heroImageKey] ||
    PREVIEW_IMAGES.reception;
  const videoItem = page.videoKey ? CLINIC_VIDEOS[page.videoKey] : null;
  const isEmergency = page.slug === '/emergency-dentist-jerusalem';
  const isGallery = page.slug === '/gallery-patient-stories';
  const isInsurance = page.slug === '/insurance-jerusalem';
  const isPrivacy = page.slug === '/privacy';
  const matchingGuides = PATIENT_GUIDES.filter((g) => g.relatedSlugs.includes(page.slug));

  return (
    <div className="bg-[#F7F4EE] text-[#191919]">
      {/* Quiet Breadcrumbs */}
      <div className="border-b border-[#D8CEBE]/70">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-3.5">
          <nav aria-label="פירורי לחם" className="flex items-center gap-2 text-xs text-[#5F584E]">
            <a href="/" onClick={(e) => go(e, '/')} className="hover:text-[#141210] transition-colors">
              דף הבית
            </a>
            <ChevronLeft className="w-3.5 h-3.5 text-[#B87345]" aria-hidden="true" />
            <span aria-current="page" className="text-[#141210]">
              {page.navLabel}
            </span>
          </nav>
        </div>
      </div>

      {/* Serene Editorial Hero with Arched Image */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 space-y-7">
            <div className="flex items-center gap-3">
              <span className="w-8 h-px bg-[#B87345]" aria-hidden="true" />
              <p className="text-xs text-[#8F532C] tracking-wide">{page.kicker}</p>
            </div>
            <h1 className="font-display text-[clamp(2.3rem,4.6vw,4rem)] font-normal leading-[1.1] text-[#141210]">
              {page.h1}
            </h1>
            <p className="text-base md:text-lg leading-[1.8] text-[#5F584E] max-w-2xl">
              {page.lead}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              {isEmergency ? (
                <a
                  href={SITE_CONFIG.phoneHref}
                  onClick={() => trackNonPiiEvent('phone_click', {pagePath: page.slug, placement: 'emergency_hero'})}
                  className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#B87345] text-[#FFFFFF] hover:bg-[#8F532C] transition-colors text-sm font-medium"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>חיוג מהיר לבדיקת זמינות: </span>
                  <span className="tabular-nums" dir="ltr">{SITE_CONFIG.phoneDisplay}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onBookClick}
                  className="px-8 py-4 bg-[#141210] text-[#F7F4EE] hover:bg-[#B87345] transition-colors text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
                >
                  לתיאום פגישת ייעוץ
                </button>
              )}

              {!isEmergency && (
                <a
                  href={SITE_CONFIG.phoneHref}
                  onClick={() => trackNonPiiEvent('phone_click', {pagePath: page.slug, placement: 'page_hero'})}
                  className="inline-flex items-center gap-2 text-sm text-[#141210] border-b border-[#141210]/30 hover:border-[#B87345] pb-1 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#B87345]" aria-hidden="true" />
                  <span className="tabular-nums" dir="ltr">{SITE_CONFIG.phoneDisplay}</span>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            {isTreatmentDiagram ? (
              <figure className="w-full max-w-[560px] mx-auto lg:mr-auto lg:ml-0 space-y-2.5">
                <div
                  className={`rounded-3xl overflow-hidden luxury-shadow ring-1 ring-[#DBC6B7]/80 ${
                    isFullPhotoDiagram
                      ? 'bg-[#1D1612] aspect-[16/10]'
                      : 'bg-gradient-to-br from-[#FFFFFF] via-[#FAF6F0] to-[#F1E8DC] p-4 sm:p-6'
                  }`}
                >
                  <ClinicMediaImage
                    fallbackSrc={heroFallback}
                    alt={`${page.h1} — מרפאת AmroDent ירושלים`}
                    priority
                    className={
                      isFullPhotoDiagram
                        ? 'w-full h-full object-cover object-center'
                        : 'w-full h-auto max-h-[340px] object-contain mx-auto block'
                    }
                  />
                </div>
                <figcaption className="text-[11px] text-[#5F584E] text-center lg:text-right px-1">
                  הדמיה רפואית להמחשה בלבד · מרפאת AmroDent ירושלים
                </figcaption>
              </figure>
            ) : (
              <div className="arch-frame overflow-hidden aspect-[4/5] max-w-[440px] mx-auto lg:mr-auto lg:ml-0 bg-[#E8DFD0] luxury-shadow">
                <ClinicMediaImage
                  fallbackSrc={heroFallback}
                  alt={`${page.h1} — מרפאת AmroDent ירושלים`}
                  priority
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Sanctuary */}
      <section className="bg-[#FFFFFF] py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-16">
          <article className="lg:col-span-8 space-y-16 prose-editorial">
            <div className="space-y-6">
              {page.overviewParagraphs.map((para, i) => (
                <p key={i} className="text-base md:text-[1.08rem] text-[#191919]/88 leading-[1.95]">
                  {para}
                </p>
              ))}
            </div>

            {visitGuides[page.slug] && <ConsultationGuide key={page.slug} guide={visitGuides[page.slug]} />}

            {patientLinks[page.slug] && (
              <nav aria-label="מידע נוסף לתכנון הטיפול" className="space-y-3 border-t border-[#EEE8DC] pt-6">
                <h2 className="font-display text-2xl">לקראת הביקור במרפאה בירושלים</h2>
                <div className="flex flex-wrap gap-x-5 gap-y-3 underline underline-offset-4">
                  {patientLinks[page.slug].map(([href, label]) => (
                    <a key={href} href={href} onClick={(e) => go(e, href)}>{label}</a>
                  ))}
                  {page.slug === '/dental-implants-jerusalem' && <>
                    <a href="/bone-grafting">מתי שוקלים השתלת עצם?</a>
                    <a href="/closed-sinus-lift">הרמת סינוס סגורה בלסת העליונה</a>
                  </>}
                  {page.slug === '/deep-sedation' && <a href="https://www.gov.il/he/pages/mr03-2023">הנחיות משרד הבריאות לסדציה והרדמה כללית ברפואת שיניים</a>}
                  {page.slug === '/clear-aligners' && <a href="https://aaoinfo.org/treatments/aligners/">מדריך האיגוד האמריקאי לאורתודונטיה לקשתיות שקופות (אנגלית)</a>}
                  {page.slug === '/wisdom-tooth-extraction' && <a href="https://www.mouthhealthy.org/all-topics-a-z/wisdom-teeth/">מדריך איגוד רופאי השיניים האמריקאי לשיני בינה (אנגלית)</a>}
                  <a href="/articles">מדריכים למטופלים</a>
                  <a href="/contact">הגעה לעמק רפאים 43, ירושלים</a>
                </div>
              </nav>
            )}
            {isInsurance && (
              <div className="space-y-6 pt-6 border-t border-[#EEE8DC]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161412] text-[#F6DFC6] text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#D48D60]" aria-hidden="true" />
                    <span>מורשה שתלים · הסדרי ביטוח מאושרים בירושלים</span>
                  </span>
                  {SITE_CONFIG.whatsappHref && (
                    <a
                      href={`${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent('שלום מרפאת AmroDent, אשמח לבדוק זכאות לטיפול בהסדר ביטוח (מנורה מבטחים / הראל / הפניקס).')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackNonPiiEvent('whatsapp_click', {pagePath: page.slug, placement: 'insurance_page'})}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B87345] hover:bg-[#8F532C] text-[#FFFFFF] text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>בדיקת זכאות בוואטסאפ</span>
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {INSURANCE_PARTNERS.map((partner) => (
                    <div
                      key={partner.key}
                      className="rounded-2xl border border-[#DBC6B7] bg-[#FAF6F0] p-5 space-y-4 flex flex-col justify-between"
                    >
                      <div className="bg-[#FFFFFF] rounded-xl p-4 h-24 flex items-center justify-center ring-1 ring-[#EEE8DC]">
                        <ResponsiveImage
                          src={partner.logoSrc}
                          sizes="160px"
                          alt={partner.logoAltHe}
                          loading="lazy"
                          className="max-h-14 w-auto max-w-full object-contain block"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="font-display text-xl font-normal text-[#141210]">
                          {partner.nameHe}
                        </h3>
                        <p className="text-xs text-[#5F584E] leading-relaxed">{partner.noteHe}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-[#5F584E] leading-relaxed">
                  * הכיסוי הביטוחי, ההשתתפות העצמית ותנאי ההסדר כפופים לפוליסה האישית של כל מטופל ולאישור חברת הביטוח הרלוונטית. הלוגואים מוצגים לצורך זיהוי חברות הביטוח בלבד והזכויות בהם שמורות לבעליהם.
                </p>
              </div>
            )}

            {videoItem && !isGallery && (
              <div className="pt-4">
                <ClinicVideoPlayer video={videoItem} theme="light" />
              </div>
            )}

            {(page.indications?.length || page.alternatives?.length) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-10 border-t border-[#EEE8DC]">
                {page.indications && page.indications.length > 0 && (
                  <div className="space-y-5">
                    <h2 className="font-display text-2xl md:text-3xl font-normal text-[#141210]">
                      למי מתאים הטיפול?
                    </h2>
                    <ul className="space-y-3.5 text-sm md:text-base text-[#5F584E] leading-relaxed">
                      {page.indications.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B87345] mt-2.5 shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {page.alternatives && page.alternatives.length > 0 && (
                  <div className="space-y-5">
                    <h2 className="font-display text-2xl md:text-3xl font-normal text-[#141210]">
                      חלופות טיפוליות קיימות
                    </h2>
                    <ul className="space-y-3.5 text-sm md:text-base text-[#5F584E] leading-relaxed">
                      {page.alternatives.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#141210]/35 mt-2.5 shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {page.stages && page.stages.length > 0 && (
              <div className="space-y-8 pt-10 border-t border-[#EEE8DC]">
                <h2 className="font-display text-3xl md:text-4xl font-normal text-[#141210]">
                  שלבי הטיפול במרפאה
                </h2>
                <div className="divide-y divide-[#EEE8DC] border-y border-[#EEE8DC]">
                  {page.stages.map((st) => (
                    <div key={st.step} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-8">
                      <div className="sm:col-span-4 flex items-baseline gap-4">
                        <span className="text-xs tabular-nums text-[#B87345]">{st.step}</span>
                        <h3 className="font-display text-xl font-normal text-[#141210]">{st.title}</h3>
                      </div>
                      <p className="sm:col-span-8 text-sm md:text-base text-[#5F584E] leading-relaxed">
                        {st.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {page.extraSections &&
              page.extraSections.map((section) => (
                <div key={section.heading} className="space-y-5 pt-10 border-t border-[#EEE8DC]">
                  <h2 className="font-display text-2xl md:text-3xl font-normal text-[#141210]">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-base text-[#191919]/88 leading-[1.9]">
                      {p}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-3 text-sm md:text-base text-[#5F584E] leading-relaxed pt-1">
                      {section.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-3">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B87345] mt-2.5 shrink-0" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

            {/* Verified public patient information; no unverified outcomes or clinical-review claims. */}
            {['/dental-implants-jerusalem','/same-day-implants','/full-mouth-rehabilitation-jerusalem','/all-on-4','/all-on-6','/single-tooth-implant','/about-dr-amro'].includes(page.slug) && (
              <div className="pt-5 border-t border-[#EEE8DC] text-sm text-[#5F584E] leading-relaxed space-y-2">
                <p className="font-medium text-[#141210]">מידע ומקורות לעיון</p>
                <p>עדכון מידע וקישורים: {['/about-dr-amro','/dental-implants-jerusalem','/full-mouth-rehabilitation-jerusalem'].includes(page.slug) ? <time dateTime="2026-12-29">29.12.2026</time> : <time dateTime="2026-12-27">27.12.2026</time>}</p>
                {page.slug !== '/about-dr-amro' && (
                  <>
                    <p>כדאי לשוחח עם הרופא על התאמה אישית, חלופות, סיכונים וזמן החלמה. התוצאה והצורך בשיקום זמני משתנים בין מטופלים; התמונות והדוגמאות אינן מבטיחות תוצאה זהה.</p>
                    <p>
                      <a className="underline underline-offset-4" href="https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know" target="_blank" rel="noopener noreferrer">FDA – מידע למטופלים על השתלות שיניים</a>
                      {' · '}<a className="underline underline-offset-4" href="https://www.mouthhealthy.org/all-topics-a-z/implants" target="_blank" rel="noopener noreferrer">ADA – מידע על שתלים דנטליים</a>
                      {' · '}<a className="underline underline-offset-4" href="https://pubmed.ncbi.nlm.nih.gov/?term=dental+implants" target="_blank" rel="noopener noreferrer">PubMed – מחקרים על שתלים דנטליים</a>
                      {' · '}<a className="underline underline-offset-4" href="https://www.cochranelibrary.com/search?q=dental%20implants" target="_blank" rel="noopener noreferrer">Cochrane – סקירות על השתלות</a>
                    </p>
                    <p><a href="/dental-implant-prices" className="underline underline-offset-4">מה כוללת הצעת המחיר להשתלות ושיקום?</a></p>
                  </>
                )}
                <p>
                  <a className="underline underline-offset-4" href={SITE_CONFIG.idaProfileUrl} target="_blank" rel="noopener noreferrer">IDA – פרופיל ד״ר סעדאללה עמרו</a>
                  {' · '}<a className="underline underline-offset-4" href={SITE_CONFIG.ministryLicenseUrl} target="_blank" rel="noopener noreferrer">משרד הבריאות – מאגר הרישוי 2138775</a>
                  {' · '}<a className="underline underline-offset-4" href="https://www.iti.org/" target="_blank" rel="noopener noreferrer">ITI – ארגון להשתלות שיניים</a>
                  {' · '}<a className="underline underline-offset-4" href="https://www.eao.org/" target="_blank" rel="noopener noreferrer">EAO – האקדמיה האירופית להשתלות</a>
                </p>
              </div>
            )}

            {(page.risksAndLimitations?.length || page.recoveryAndMaintenance?.length) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-10 border-t border-[#EEE8DC]">
                {page.risksAndLimitations && page.risksAndLimitations.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-display text-2xl font-normal text-[#141210]">סיכונים ומגבלות אפשריים</h2>
                    <ul className="space-y-3 text-sm text-[#5F584E] leading-relaxed">
                      {page.risksAndLimitations.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#8F532C] mt-2 shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {page.recoveryAndMaintenance && page.recoveryAndMaintenance.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-display text-2xl font-normal text-[#141210]">החלמה ותחזוקה שוטפת</h2>
                    <ul className="space-y-3 text-sm text-[#5F584E] leading-relaxed">
                      {page.recoveryAndMaintenance.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#141210]/40 mt-2 shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {isGallery && (
              <div className="space-y-16 pt-8 border-t border-[#EEE8DC]">
                <GalleryLightbox compact />
                <div className="space-y-12 pt-8 border-t border-[#EEE8DC]">
                  <h2 className="font-display text-3xl font-normal text-[#141210]">ספריית הווידאו של המרפאה</h2>
                  <div className="space-y-12">
                    <ClinicVideoPlayer video={CLINIC_VIDEOS.clinicPromo} theme="light" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 pt-6 border-t border-[#EEE8DC]">
                    <ClinicVideoPlayer video={CLINIC_VIDEOS.drAmroInterview} theme="light" compactCaption />
                    <ClinicVideoPlayer video={CLINIC_VIDEOS.doctorAdditional} theme="light" compactCaption />
                    <ClinicVideoPlayer video={CLINIC_VIDEOS.dentalImplants} theme="light" compactCaption />
                    <ClinicVideoPlayer video={CLINIC_VIDEOS.testimonialOfir} theme="light" compactCaption />
                  </div>
                </div>
              </div>
            )}

            {isPrivacy && (
              <div id="meta-privacy" className="scroll-mt-32">
                <ConsentBanner settings />
              </div>
            )}
            {isPrivacy && (
              <div className="py-6 border-y border-[#D8CEBE] text-xs text-[#5F584E] leading-relaxed space-y-1">
                <p className="text-[#141210] font-medium">כתובת רשמית לטפסי Meta Instant Forms</p>
                <p dir="ltr" className="text-right text-[#141210]">{SITE_CONFIG.privacyUrl}</p>
              </div>
            )}

            {page.faqs.length > 0 && (
              <div className="space-y-6 pt-10 border-t border-[#EEE8DC]">
                <h2 className="font-display text-3xl font-normal text-[#141210]">שאלות נפוצות</h2>
                <FaqAccordion items={page.faqs} />
              </div>
            )}

            {!isPrivacy && (
              <p className="text-xs leading-relaxed text-[#5F584E] pt-8 border-t border-[#EEE8DC]">
                {JERUSALEM_AREAS_NOTE}
              </p>
            )}
          </article>

          {/* Quiet Floating Margin Column */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-12">
              <div className="space-y-5 pb-10 border-b border-[#D8CEBE]">
                <p className="text-xs text-[#8F532C] tracking-wide">פרטי המרפאה</p>
                <div className="space-y-3 text-sm text-[#141210]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#B87345] shrink-0 mt-1" aria-hidden="true" />
                    <span>{SITE_CONFIG.addressHe}</span>
                  </p>
                  <p className="flex items-center gap-2.5 text-xs text-[#5F584E]">
                    <Car className="w-4 h-4 text-[#B87345] shrink-0" aria-hidden="true" />
                    <span>{SITE_CONFIG.parkingHe}</span>
                  </p>
                  <p className="flex items-center gap-2.5 pt-1">
                    <Phone className="w-4 h-4 text-[#B87345] shrink-0" aria-hidden="true" />
                    <a
                      href={SITE_CONFIG.phoneHref}
                      onClick={() => trackNonPiiEvent('phone_click', {pagePath: page.slug, placement: 'sidebar'})}
                      className="tabular-nums hover:text-[#8F532C]"
                      dir="ltr"
                    >
                      {SITE_CONFIG.phoneDisplay}
                    </a>
                  </p>
                </div>

                <div className="pt-2">
                  <SocialLinksBar
                    currentSlug={page.slug}
                    placement="sidebar"
                    theme="light"
                    includeDirectories
                    variant="pills"
                  />
                </div>
              </div>

              {matchingGuides.length > 0 && (
                <div className="space-y-4 pb-10 border-b border-[#D8CEBE]">
                  <h2 className="font-body text-xs text-[#8F532C] tracking-wide">
                    מדריכים להורדה (PDF)
                  </h2>
                  <ul className="space-y-3">
                    {matchingGuides.map((guide) => (
                      <li key={guide.key}>
                        <a
                          href={guide.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#DBC6B7]/75 hover:border-[#B87345] transition-colors"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-xs font-semibold text-[#141210] group-hover:text-[#8F532C] leading-snug">
                              {guide.titleHe}
                            </p>
                            <span className="text-[10px] tabular-nums text-[#8F532C]/85">
                              {guide.pagesLabelHe}
                            </span>
                          </div>
                          <Download className="w-4 h-4 text-[#B87345] shrink-0 mt-0.5" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {page.relatedSlugs.length > 0 && (
                <div className="space-y-4">
                  <h2 className="font-body text-xs text-[#8F532C] tracking-wide">
                    טיפולים קשורים ומידע נוסף
                  </h2>
                  <ul className="divide-y divide-[#EEE8DC] border-t border-[#EEE8DC]">
                    {page.relatedSlugs.map((slug) => {
                      const rel = PAGE_BY_SLUG[slug];
                      if (!rel) return null;
                      return (
                        <li key={slug}>
                          <a
                            href={slug}
                            onClick={(e) => go(e, slug)}
                            className="py-4 flex items-center justify-between gap-4 font-display text-lg text-[#141210] hover:text-[#8F532C] transition-colors group"
                          >
                            <span>{rel.h1}</span>
                            <ArrowLeft className="w-3.5 h-3.5 text-[#B87345] shrink-0 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* Minimalist Consultation Section */}
      {!isPrivacy && (
        <section id="appointment-section" className="bg-[#F7F4EE] border-t border-[#D8CEBE] py-20 md:py-28">
          <div className="max-w-[780px] mx-auto px-6 md:px-12 space-y-10">
            <div className="text-center space-y-3">
              <p className="text-xs text-[#8F532C] tracking-wide">פגישת ייעוץ אישית</p>
              <h2 className="font-display text-3xl md:text-5xl font-normal text-[#141210]">
                {page.ctaHeadline || 'נשמח לחזור אליכם לשיחת הכוונה'}
              </h2>
              <p className="text-sm text-[#5F584E]">
                {page.ctaSubtitle || `${SITE_CONFIG.addressHe} · ${SITE_CONFIG.parkingHe}`}
              </p>
            </div>
            <AppointmentForm sourcePageSlug={page.slug} theme="light" onNavigate={onNavigate} />
          </div>
        </section>
      )}
    </div>
  );
}

export function NotFoundView({onNavigate}: {onNavigate: (slug: string) => void}) {
  return (
    <section className="max-w-[760px] mx-auto px-6 py-32 text-center space-y-7">
      <p className="text-xs tabular-nums text-[#8F532C]">שגיאה 404</p>
      <h1 className="font-display text-4xl md:text-6xl font-normal text-[#141210]">
        העמוד שחיפשתם לא נמצא
      </h1>
      <p className="text-base text-[#5F584E] leading-relaxed">
        תוכלו לחזור לדף הבית או ליצור קשר ישירות עם מרפאת AmroDent במספר{' '}
        <span className="tabular-nums" dir="ltr">{SITE_CONFIG.phoneDisplay}</span>.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="px-8 py-3.5 bg-[#141210] text-[#F7F4EE] hover:bg-[#B87345] transition-colors text-sm font-medium"
        >
          חזרה לדף הבית
        </a>
        <a
          href="/contact"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/contact');
          }}
          className="text-sm text-[#141210] border-b border-[#141210]/30 hover:border-[#B87345] pb-1"
        >
          יצירת קשר
        </a>
      </div>
    </section>
  );
}
