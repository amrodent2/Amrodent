import {VideoGuide} from "./VideoGuide";
import {Directions, GuideDirectory, PatientSources, QuoteReview, SingleToothOptions} from './PatientTools';
import {ConsentBanner} from './ConsentBanner';
import {ResponsiveImage} from './ResponsiveImage';
import {ArrowLeft, ChevronLeft, Download, MapPin, Phone, Car, MessageCircle, ShieldCheck} from 'lucide-react';
import {SitePage} from '../data/types';
import {useSiteLanguage} from '../siteLanguage';
import {BRAND_VISUALS, CLINIC_VIDEOS, DOCTOR_PORTRAIT, PREVIEW_IMAGES} from '../config/mediaManifest';
import {INSURANCE_PARTNERS, PATIENT_GUIDES, SITE_CONFIG} from '../config/siteConfig';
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

const patientLinks: Record<string, [string, string, string][]> = {
  "/same-day-implants": [
    ["/single-tooth-implant", "מה האפשרויות לשן קדמית חסרה?", "What can replace a missing front tooth?"],
    ["/full-mouth-rehabilitation-jerusalem", "איך מתכננים שיקום של לסת שלמה?", "How do you plan a full arch of teeth?"]
  ],
  "/single-tooth-implant": [
    ["/same-day-implants", "מתי אפשר לחבר כתר זמני?", "When can I have a temporary crown?"],
    ["/zirconia-crowns", "איך מתאימים את הכתר הסופי?", "How do you fit the final crown?"]
  ],
  "/about-dr-amro": [
    [
      "/dental-implants-jerusalem", "חסרות שיניים? אפשרויות להשתלה", "Implant options for missing teeth"
    ],
    [
      "/full-mouth-rehabilitation-jerusalem", "בדיקת תוכנית לשיקום הפה", "Review a full-mouth treatment plan"
    ],
    [
      "/clear-aligners", "בדיקת התאמה לקשתיות שקופות", "Could clear aligners work for me?"
    ],
    [
      "/wisdom-tooth-extraction", "בירור לפני עקירת שן בינה", "Before a wisdom tooth extraction"
    ],
    [
      "/deep-sedation", "טשטוש עמוק עם רופא מרדים", "Deep sedation with an anesthesiologist"
    ]
  ],
  "/dental-implants-jerusalem": [
    [
      "/single-tooth-implant", "חסרה לי שן אחת – מהן האפשרויות?", "I’m missing one tooth. What are my options?"
    ],
    [
      "/implants-low-bone", "אמרו לי שאין מספיק עצם", "I’ve been told I have too little bone"
    ],
    [
      "/dental-implant-prices", "איך משווים הצעות מחיר להשתלה?", "How can I compare implant estimates?"
    ]
  ],
  "/full-mouth-rehabilitation-jerusalem": [
    [
      "/dental-implants-jerusalem", "מתי בוחנים גשר על גבי שתלים?", "When is an implant bridge an option?"
    ],
    [
      "/all-on-4", "שיקום לסת על ארבעה שתלים", "A full arch on four implants"
    ],
    [
      "/all-on-6", "שיקום לסת על שישה שתלים", "A full arch on six implants"
    ]
  ],
  "/wisdom-tooth-extraction": [
    [
      "/emergency-dentist-jerusalem", "כאב או נפיחות – מתי לפנות בדחיפות?", "When does pain or swelling need urgent attention?"
    ],
    [
      "/deep-sedation", "האם אפשר לשקול טשטוש לקראת עקירה?", "Can I ask about sedation for an extraction?"
    ]
  ],
  "/deep-sedation": [
    [
      "/dental-anxiety", "איך מתמודדים עם חשש מטיפול שיניים?", "How can I manage dental anxiety?"
    ],
    [
      "/wisdom-tooth-extraction", "מה בודקים לפני עקירת שן בינה?", "What should I ask before wisdom tooth removal?"
    ],
    [
      "/dental-implants-jerusalem", "תכנון השתלות שיניים", "Planning implant surgery"
    ]
  ],
  "/clear-aligners": [
    [
      "/digital-dentistry", "מה מראה סריקה דיגיטלית?", "What does a digital scan show?"
    ],
    [
      "/about-dr-amro", "היכרות עם ד״ר עמרו", "Meet Dr. Amro"
    ]
  ]
};

type VisitGuide = {
  heading: string;
  summary: string;
  questions: string[];
  reference?: [string, string];
};

const visitGuidesHe: Record<string, VisitGuide> = {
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

const visitGuidesEn: Record<string, VisitGuide> = {
  '/dental-implants-jerusalem': {
    heading: 'How do I compare two implant plans in Jerusalem?',
    summary: 'Bring an existing estimate to your consultation. For a gap of three teeth, the number of teeth on the bridge may differ from the number of implants underneath it. Ask to see both in writing.',
    questions: [
      'Who places the implants, and who plans and fits the bridge or crown?',
      'What can I wear while I heal, and does the estimate include it?',
      'What is the total for the implants, abutments and final teeth? Which follow-up visits are included?',
    ],
  },
  '/clear-aligners': {
    heading: 'What does a clear aligner plan include?',
    summary: 'At your visit in the German Colony, discuss how often you need to come in and what happens after the first set of trays. If you travel between Jerusalem and the US, mention your dates before starting.',
    questions: [
      'Who plans how my teeth will move, and who checks my progress in Jerusalem?',
      'What does the fee cover if I need another scan or an extra set of trays?',
      'Which retainer will I need afterward, and what would it cost to replace?',
    ],
  },
  '/wisdom-tooth-extraction': {
    heading: 'Planning a visit for an impacted wisdom tooth',
    summary: 'Tell us if you have a referral and when your last X-ray was taken. If you were referred for two teeth, ask about monitoring, removal and fees for each tooth separately.',
    questions: [
      'Who would remove the tooth? Do I need a referral to an oral and maxillofacial surgeon?',
      'Does the estimate cover a follow-up visit and removal of any stitches?',
      'How much time should I allow for recovery, and whom can I call if the pain gets worse?',
    ],
  },
  '/deep-sedation': {
    heading: 'Where can I have dental treatment under deep sedation in Jerusalem?',
    summary: 'An anesthesiologist can provide deep sedation at AmroDent, 43 Emek Refaim Street, after an assessment. If you have a referral for general anesthesia, that treatment takes place in a hospital only.',
    questions: [
      'Who will be my dentist and anesthesiologist?',
      'What does the anesthesiologist need for my assessment? When will I receive written instructions on fasting and medications?',
      'Is the anesthesia fee separate? How much recovery time should I allow when arranging for someone to take me home?',
    ],
  },
};

const handoutTitles: Record<string, string> = {
  'clinic-brochure': 'About AmroDent',
  'pre-implant': 'Preparing for an implant',
  'blood-tests': 'Blood tests before implant surgery',
  'post-op': 'Recovery after oral surgery',
  'surgical-guide': 'Guided implant surgery',
  'fixed-teeth-materials': 'Materials for implant bridges',
  'deep-sedation': 'Preparing for deep sedation',
};

const insuranceNotes = {
  menora: 'Ask whether your Menora Mivtachim plan includes the proposed implants or other dental care in Jerusalem.',
  harel: 'We can help you check whether your Harel plan covers implant treatment and what documents you need.',
  phoenix: 'Ask about coverage for implants and restorative dentistry under your Phoenix policy.',
};

const internationalPhone = '+972 2 651 0251';
const addressEn = '43 Emek Refaim Street, Entrance B, second floor, German Colony, Jerusalem';
const parkingEn = 'Patient parking and elevator access are available.';

function ConsultationGuide({guide}: {guide: VisitGuide}) {
  const {t,href} = useSiteLanguage();
  return (
    <section aria-labelledby="visit-heading" className="rounded-2xl border border-[#D8CEBE] bg-[#FAF8F4] p-5 md:p-8 space-y-5">
      <h2 id="visit-heading" className="font-display text-2xl md:text-3xl text-[#141210]">{guide.heading}</h2>
      <p className="leading-[1.85]">{guide.summary}</p>
      <fieldset className="space-y-3">
        <legend className="font-medium">{t('סמנו את השאלות שתרצו לשאול בפגישה','Select the questions you want to ask at your visit')}</legend>
        {guide.questions.map(question => (
          <label key={question} className="flex items-start gap-3 cursor-pointer leading-relaxed py-1">
            <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#815033]" />
            <span>{question}</span>
          </label>
        ))}
      </fieldset>
      <p className="text-sm text-[#5F584E]">{t('הסימון זמני. אפשר לשמור צילום מסך לקראת הביקור.','Your selections stay on this page. Take a screenshot to bring them to your visit.')}</p>
      <div className="border-t border-[#D8CEBE] pt-4 space-y-2 text-sm leading-relaxed">
        <p>{t('מרפאת AmroDent בניהול','AmroDent ·')} <a className="underline underline-offset-4" href={href('/about-dr-amro')}>{t('ד״ר סעדאללה עמרו','Dr. Saadallah Amro')}</a> · {t('עמק רפאים 43, כניסה ב׳, קומה 2, ירושלים','43 Emek Refaim Street, Entrance B, second floor, Jerusalem')}</p>
        <p><a className="underline underline-offset-4" href={href('/contact')}>{t('הוראות הגעה וחניה','Directions and parking')}</a> · {t('לתיאום','Call')} <a dir="ltr" className="underline underline-offset-4" href={SITE_CONFIG.phoneHref}>{t(SITE_CONFIG.phoneDisplay, internationalPhone)}</a></p>
        {guide.reference && <p><a className="underline underline-offset-4" href={guide.reference[0]} target="_blank" rel="noopener noreferrer">{guide.reference[1]}{t(' (באנגלית)','')}</a></p>}
      </div>
    </section>
  );
}

export function InnerPageView({page, onNavigate, onBookClick}: InnerPageViewProps) {
  const {en,t,href,pages}=useSiteLanguage();
  const visitGuides=en?visitGuidesEn:visitGuidesHe;
  const address=t(SITE_CONFIG.addressHe, addressEn);
  const parking=t(SITE_CONFIG.parkingHe, parkingEn);
  function go(e: React.MouseEvent<HTMLAnchorElement>, slug: string) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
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
          <nav aria-label={t('פירורי לחם','Breadcrumb')} className="flex items-center gap-2 text-xs text-[#5F584E]">
            <a href={href('/')} onClick={(e) => go(e, '/')} className="hover:text-[#141210] transition-colors">
              {t('דף הבית','Home')}
            </a>
            <ChevronLeft className="ltr:rotate-180 w-3.5 h-3.5 text-[#B87345]" aria-hidden="true" />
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
                  onClick={() => !en && trackNonPiiEvent('phone_click', {pagePath: page.slug, placement: 'emergency_hero'})}
                  className="inline-flex items-center ltr:flex-wrap gap-2.5 px-8 py-4 bg-[#B87345] text-[#FFFFFF] hover:bg-[#8F532C] transition-colors text-sm font-medium"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>{t('חיוג מהיר לבדיקת זמינות: ','Call the clinic')}</span>
                  <span className="tabular-nums" dir="ltr">{t(SITE_CONFIG.phoneDisplay, internationalPhone)}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onBookClick}
                  className="px-8 py-4 bg-[#141210] text-[#F7F4EE] hover:bg-[#B87345] transition-colors text-sm font-medium cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t('בקשו שיחה לתיאום ייעוץ','Request a call')}
                </button>
              )}

              {en && isEmergency && (
                <a href="tel:101" className="inline-flex items-center gap-2 text-sm text-[#141210] border-b border-[#141210]/30 hover:border-[#B87345] pb-1">
                  <Phone className="w-4 h-4 text-[#B87345]" aria-hidden="true" />
                  Call 101 for an ambulance in Israel
                </a>
              )}
              {!isEmergency && (
                <a
                  href={SITE_CONFIG.phoneHref}
                  onClick={() => !en && trackNonPiiEvent('phone_click', {pagePath: page.slug, placement: 'page_hero'})}
                  className="inline-flex items-center gap-2 text-sm text-[#141210] border-b border-[#141210]/30 hover:border-[#B87345] pb-1 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#B87345]" aria-hidden="true" />
                  <span className="tabular-nums" dir="ltr">{t(SITE_CONFIG.phoneDisplay, internationalPhone)}</span>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            {isTreatmentDiagram ? (
              <figure className="w-full max-w-[560px] mx-auto lg:ms-auto lg:me-0 space-y-2.5">
                <div
                  className={`rounded-3xl overflow-hidden luxury-shadow ring-1 ring-[#DBC6B7]/80 ${
                    isFullPhotoDiagram
                      ? 'bg-[#1D1612] aspect-[16/10]'
                      : 'bg-gradient-to-br from-[#FFFFFF] via-[#FAF6F0] to-[#F1E8DC] p-4 sm:p-6'
                  }`}
                >
                  <ClinicMediaImage
                    key={heroFallback}
                    fallbackSrc={heroFallback}
                    alt={page.h1 + t(' — מרפאת AmroDent ירושלים', ' · AmroDent Jerusalem')}
                    priority
                    sizes="(max-width: 608px) calc(100vw - 48px), (max-width: 1023px) 560px, (max-width: 1440px) 39vw, 560px"
                    className={
                      isFullPhotoDiagram
                        ? 'w-full h-full object-cover object-center'
                        : 'w-full h-auto max-h-[340px] object-contain mx-auto block'
                    }
                  />
                </div>
                <figcaption className="text-[11px] text-[#5F584E] text-center lg:text-start px-1">
                  {t('הדמיה רפואית להמחשה בלבד · מרפאת AmroDent ירושלים','For illustration only · AmroDent Jerusalem')}
                </figcaption>
              </figure>
            ) : (
              <div className="arch-frame overflow-hidden aspect-[4/5] max-w-[440px] mx-auto lg:ms-auto lg:me-0 bg-[#E8DFD0] luxury-shadow">
                <ClinicMediaImage
                  key={heroFallback}
                  fallbackSrc={heroFallback}
                  alt={page.h1 + t(' — מרפאת AmroDent ירושלים', ' · AmroDent Jerusalem')}
                  priority
                  sizes="(max-width: 488px) calc(100vw - 48px), (max-width: 1023px) 440px, (max-width: 1150px) 39vw, 440px"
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

            {page.slug === '/articles' && <GuideDirectory />}
            {page.slug === '/single-tooth-implant' && <SingleToothOptions />}
            {page.slug === '/contact' && <Directions />}
            <VideoGuide key={page.slug} slug={page.slug} />
            {page.slug === '/dental-implant-prices' && <QuoteReview onBookClick={onBookClick} />}
            {visitGuides[page.slug] && <ConsultationGuide key={page.slug} guide={visitGuides[page.slug]} />}

            {patientLinks[page.slug] && (
              <nav aria-label={t('מידע נוסף לתכנון הטיפול','More about planning treatment')} className="space-y-3 border-t border-[#EEE8DC] pt-6">
                <h2 className="font-display text-2xl">{t('לקראת הביקור במרפאה בירושלים','Plan your visit in Jerusalem')}</h2>
                <div className="flex flex-wrap gap-x-5 gap-y-3 underline underline-offset-4">
                  {patientLinks[page.slug].map(([slug, heLabel, enLabel]) => (
                    <a key={slug} href={href(slug)} onClick={(e) => go(e, slug)}>{t(heLabel, enLabel)}</a>
                  ))}
                  {page.slug === '/dental-implants-jerusalem' && <>
                    <a href={href('/bone-grafting')}>{t('מתי שוקלים השתלת עצם?','When might I need a bone graft?')}</a>
                    <a href={href('/closed-sinus-lift')}>{t('הרמת סינוס סגורה בלסת העליונה','Closed sinus lift for the upper jaw')}</a>
                  </>}
                  {page.slug === '/deep-sedation' && <a href="https://www.gov.il/he/pages/mr03-2023">{t('הנחיות משרד הבריאות לסדציה והרדמה כללית ברפואת שיניים','Ministry of Health guidance on dental sedation and general anesthesia (Hebrew)')}</a>}
                  {page.slug === '/clear-aligners' && <a href="https://aaoinfo.org/treatments/aligners/">{t('מדריך האיגוד האמריקאי לאורתודונטיה לקשתיות שקופות (אנגלית)','American Association of Orthodontists guide to clear aligners')}</a>}
                  {page.slug === '/wisdom-tooth-extraction' && <a href="https://www.mouthhealthy.org/all-topics-a-z/wisdom-teeth/">{t('מדריך איגוד רופאי השיניים האמריקאי לשיני בינה (אנגלית)','American Dental Association guide to wisdom teeth')}</a>}
                  <a href={href('/articles')}>{t('מדריכים למטופלים','All patient guides')}</a>
                  <a href={href('/contact')}>{t('הגעה לעמק רפאים 43, ירושלים','Directions to 43 Emek Refaim Street')}</a>
                </div>
              </nav>
            )}
            {isInsurance && (
              <div className="space-y-6 pt-6 border-t border-[#EEE8DC]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161412] text-[#F6DFC6] text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#D48D60]" aria-hidden="true" />
                    <span>{t('מורשה שתלים · הסדרי ביטוח מאושרים בירושלים','Implant care through participating Israeli insurance plans')}</span>
                  </span>
                  {SITE_CONFIG.whatsappHref && (
                    <a
                      href={`${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent(t('שלום מרפאת AmroDent, אשמח לבדוק זכאות לטיפול בהסדר ביטוח (מנורה מבטחים / הראל / הפניקס).','Hello AmroDent, could you help me check my dental insurance coverage?'))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => !en && trackNonPiiEvent('whatsapp_click', {pagePath: page.slug, placement: 'insurance_page'})}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B87345] hover:bg-[#8F532C] text-[#FFFFFF] text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{t('בדיקת זכאות בוואטסאפ','Ask about coverage on WhatsApp')}</span>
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
                          alt={t(partner.logoAltHe, partner.nameEn+' dental insurance logo')}
                          loading="lazy"
                          className="max-h-14 w-auto max-w-full object-contain block"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="font-display text-xl font-normal text-[#141210]">
                          {t(partner.nameHe, partner.nameEn)}
                        </h3>
                        <p className="text-xs text-[#5F584E] leading-relaxed">{t(partner.noteHe, insuranceNotes[partner.key])}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-[#5F584E] leading-relaxed">
                  {t('* הכיסוי הביטוחי, ההשתתפות העצמית ותנאי ההסדר כפופים לפוליסה האישית של כל מטופל ולאישור חברת הביטוח הרלוונטית. הלוגואים מוצגים לצורך זיהוי חברות הביטוח בלבד והזכויות בהם שמורות לבעליהם.','* Coverage, copays and other terms depend on your individual policy and approval from your insurer. Logos identify the insurers and belong to their respective owners.')}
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
                      {t('למי מתאים הטיפול?','When this may help')}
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
                      {t('חלופות טיפוליות קיימות','Other options to discuss')}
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
                  {t('שלבי הטיפול במרפאה','What to expect')}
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

            <PatientSources slug={page.slug} />

            {(page.risksAndLimitations?.length || page.recoveryAndMaintenance?.length) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-10 border-t border-[#EEE8DC]">
                {page.risksAndLimitations && page.risksAndLimitations.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-display text-2xl font-normal text-[#141210]">{t('סיכונים ומגבלות אפשריים','Risks and limitations')}</h2>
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
                    <h2 className="font-display text-2xl font-normal text-[#141210]">{t('החלמה ותחזוקה שוטפת','Recovery and ongoing care')}</h2>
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
                  <h2 className="font-display text-3xl font-normal text-[#141210]">{t('ספריית הווידאו של המרפאה','Clinic videos')}</h2>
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
                <p className="text-[#141210] font-medium">{t('כתובת רשמית לטפסי Meta Instant Forms','Official privacy policy URL for Meta Instant Forms')}</p>
                <p dir="ltr" className={t('text-right text-[#141210]','text-left text-[#141210]')}>{SITE_CONFIG.privacyUrl}</p>
              </div>
            )}

            {page.faqs.length > 0 && (
              <div className="space-y-6 pt-10 border-t border-[#EEE8DC]">
                <h2 className="font-display text-3xl font-normal text-[#141210]">{t('שאלות נפוצות','Frequently asked questions')}</h2>
                <FaqAccordion items={page.faqs} />
              </div>
            )}


          </article>

          {/* Quiet Floating Margin Column */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-12">
              <div className="space-y-5 pb-10 border-b border-[#D8CEBE]">
                <p className="text-xs text-[#8F532C] tracking-wide">{t('פרטי המרפאה','Plan your visit')}</p>
                <div className="space-y-3 text-sm text-[#141210]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#B87345] shrink-0 mt-1" aria-hidden="true" />
                    <span>{address}</span>
                  </p>
                  <p className="flex items-center gap-2.5 text-xs text-[#5F584E]">
                    <Car className="w-4 h-4 text-[#B87345] shrink-0" aria-hidden="true" />
                    <span>{parking}</span>
                  </p>
                  <p className="text-sm leading-6">{t(SITE_CONFIG.hoursSummaryHe,'Sunday, Monday, Wednesday and Thursday, 9 AM to 5 PM Jerusalem time. Visits by appointment.')}</p>
                  <p className="flex items-center gap-2.5 pt-1">
                    <Phone className="w-4 h-4 text-[#B87345] shrink-0" aria-hidden="true" />
                    <a
                      href={SITE_CONFIG.phoneHref}
                      onClick={() => !en && trackNonPiiEvent('phone_click', {pagePath: page.slug, placement: 'sidebar'})}
                      className="tabular-nums hover:text-[#8F532C]"
                      dir="ltr"
                    >
                      {t(SITE_CONFIG.phoneDisplay, internationalPhone)}
                    </a>
                  </p>
                  {en && !isEmergency && (
                    <p className="text-sm leading-6">Using a US or other international number? Call us or <a className="underline underline-offset-4" href={SITE_CONFIG.whatsappHref}>use WhatsApp</a> to arrange a visit. Please leave medical information out of your message.</p>
                  )}
                  {en && page.slug!=='/contact' && <a className="inline-block underline underline-offset-4" href={href('/contact')}>Parking and directions</a>}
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
                    {t('מדריכים להורדה (PDF)','Clinic handouts in Hebrew (PDF)')}
                  </h2>
                  <ul className="space-y-3">
                    {matchingGuides.map((guide) => (
                      <li key={guide.key}>
                        <a
                          href={guide.href}
                          hrefLang="he"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#DBC6B7]/75 hover:border-[#B87345] transition-colors"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-xs font-semibold text-[#141210] group-hover:text-[#8F532C] leading-snug">
                              {t(guide.titleHe, handoutTitles[guide.key] || 'Patient guide')}
                            </p>
                            <span className="text-[10px] tabular-nums text-[#8F532C]/85">
                              {t(guide.pagesLabelHe, (guide.pagesLabelHe.match(/^\d+/)?.[0] || '') + ' pages · PDF')}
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
                    {t('טיפולים קשורים ומידע נוסף','Related care and information')}
                  </h2>
                  <ul className="divide-y divide-[#EEE8DC] border-t border-[#EEE8DC]">
                    {page.relatedSlugs.map((slug) => {
                      const rel = pages[slug];
                      if (!rel) return null;
                      return (
                        <li key={slug}>
                          <a
                            href={href(slug)}
                            onClick={(e) => go(e, slug)}
                            className="py-4 flex items-center justify-between gap-4 font-display text-lg text-[#141210] hover:text-[#8F532C] transition-colors group"
                          >
                            <span>{rel.h1}</span>
                            <ArrowLeft className="ltr:rotate-180 w-3.5 h-3.5 text-[#B87345] shrink-0 transition-transform rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1" aria-hidden="true" />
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
        <section id="appointment-section" className="scroll-mt-24 bg-[#F7F4EE] border-t border-[#D8CEBE] py-20 md:py-28">
          <div id={en?'request':undefined} className="max-w-[780px] mx-auto px-6 md:px-12 space-y-10 scroll-mt-24">
            <div className="text-center space-y-3">
              <p className="text-xs text-[#8F532C] tracking-wide">{t('פגישת ייעוץ אישית','Your consultation')}</p>
              <h2 className="font-display text-3xl md:text-5xl font-normal text-[#141210]">
                {en && isEmergency ? 'Nonurgent requests only' : page.ctaHeadline || t('נשמח לחזור אליכם לשיחת הכוונה','Request a call')}
              </h2>
              <p className="text-sm text-[#5F584E]">
                {en && isEmergency
                  ? <>For urgent dental care, <a className="underline" href={SITE_CONFIG.phoneHref}>call the clinic now</a>. For a medical emergency in Israel, <a className="underline" href="tel:101">call 101</a>. Do not wait for a callback.</>
                  : page.ctaSubtitle || address+' · '+parking}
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
  const {href,t}=useSiteLanguage();
  return (
    <section className="max-w-[760px] mx-auto px-6 py-32 text-center space-y-7">
      <p className="text-xs tabular-nums text-[#8F532C]">{t('שגיאה 404','Error 404')}</p>
      <h1 className="font-display text-4xl md:text-6xl font-normal text-[#141210]">
        {t('העמוד שחיפשתם לא נמצא','Page not found')}
      </h1>
      <p className="text-base text-[#5F584E] leading-relaxed">
        {t('תוכלו לחזור לדף הבית או ליצור קשר ישירות עם מרפאת AmroDent במספר','Return to our home page or call AmroDent at')}{' '}
        <span className="tabular-nums" dir="ltr">{t(SITE_CONFIG.phoneDisplay, internationalPhone)}</span>.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
        <a
          href={href('/')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="px-8 py-3.5 bg-[#141210] text-[#F7F4EE] hover:bg-[#B87345] transition-colors text-sm font-medium"
        >
          {t('חזרה לדף הבית','Back to home')}
        </a>
        <a
          href={href('/contact')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/contact');
          }}
          className="text-sm text-[#141210] border-b border-[#141210]/30 hover:border-[#B87345] pb-1"
        >
          {t('יצירת קשר','Contact us')}
        </a>
      </div>
    </section>
  );
}
