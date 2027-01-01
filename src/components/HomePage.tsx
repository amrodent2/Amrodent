import {StartingPoints} from './PatientTools';
import {ConsentBanner} from './ConsentBanner';
import {ResponsiveImage} from './ResponsiveImage';
import {useState} from 'react';
import {
  ArrowLeft,
  Calendar,
  Car,
  Download,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import {INSURANCE_PARTNERS, PATIENT_GUIDES, SITE_CONFIG, JERUSALEM_AREAS_NOTE} from '../config/siteConfig';
import {
  BRAND_VISUALS,
  CLINIC_GALLERY,
  CLINIC_POSTERS,
  CLINIC_VIDEOS,
  DOCTOR_PORTRAIT,
  PREVIEW_IMAGES,
} from '../config/mediaManifest';
import {PAGE_BY_SLUG} from '../data/allPages';
import {ClinicMediaImage} from './ClinicMediaImage';
import {ClinicVideoPlayer} from './ClinicVideoPlayer';
import {BeforeAfterShowcase} from './BeforeAfterShowcase';
import {GalleryLightbox} from './GalleryLightbox';
import {FaqAccordion} from './FaqAccordion';
import {AppointmentForm} from './AppointmentForm';
import {SocialLinksBar} from './SocialLinksBar';
import {trackNonPiiEvent} from '../lib/analytics';

interface HomePageProps {
  onNavigate: (slug: string) => void;
  onBookClick: () => void;
}

const TRUST_METRICS = [
  {value: '+12', label: 'שנות ניסיון קליני'},
  {value: 'מורשה', label: 'שתלים בהסדרי ביטוח'},
  {value: '1:1', label: 'יחס אישי ותכנון דיגיטלי'},
  {value: 'חניה', label: 'זמינה למטופלי המרפאה'},
] as const;

const TREATMENT_CARDS = [
  {
    index: '01',
    slug: '/dental-implants-jerusalem',
    title: 'השתלות שיניים בירושלים',
    subtitle: 'מה מתאים כשחסרה שן אחת או כמה שיניים, ואיך משווים בין תוכניות השתלה?',
    preview: BRAND_VISUALS.illustrations.singleImplant,
    alt: 'הדמיית שתל דנטלי יחיד מטיטניום עם כתר זירקוניה אסתטי',
  },
  {
    index: '02',
    slug: '/full-mouth-rehabilitation-jerusalem',
    title: 'שיקום הפה בירושלים',
    subtitle: 'מבדיקת האפשרות לשמר שיניים ועד לתכנון גשר או שיקום לסת שלמה.',
    preview: BRAND_VISUALS.illustrations.allOn6,
    alt: 'הדמיית שיקום לסת שלמה בשיטת All-on-6 על גבי שישה שתלים',
    fitContain: true,
  },
  {
    index: '03',
    slug: '/all-on-4',
    title: 'שיקום לסת שלמה — All-on-4',
    subtitle: 'פתרון קבוע של לסת שלמה על גבי ארבעה שתלים בזוויות מתוכננות מראש.',
    preview: BRAND_VISUALS.illustrations.allOn4,
    alt: 'הדמיית שיקום לסת שלמה בשיטת All-on-4 על גבי ארבעה שתלים',
    fitContain: true,
  },
  {
    index: '04',
    slug: '/same-day-implants',
    title: 'שיניים ביום ההשתלה',
    subtitle: 'שיקום זמני קבוע באותו יום במקרים העומדים בקריטריונים הקליניים.',
    preview: BRAND_VISUALS.illustrations.sameDay,
    alt: 'הדמיית העמסה מיידית ביום השתלת השיניים',
    fitContain: true,
  },
  {
    index: '05',
    slug: '/bone-grafting',
    title: 'השתלת עצם והרמת סינוס',
    subtitle: 'פתרונות כירורגיים מבוקרים לבניית תשתית עצם יציבה לשתלים.',
    preview: BRAND_VISUALS.illustrations.sinusOpen,
    alt: 'הדמיית הרמת סינוס פתוחה והשתלת עצם לשתל דנטלי',
    fitContain: true,
  },
  {
    index: '06',
    slug: '/deep-sedation',
    title: 'טיפולי שיניים בטשטוש עמוק',
    subtitle: 'טשטוש עמוק במרפאה עם רופא מרדים. הרדמה כללית בבית חולים בלבד.',
    preview: BRAND_VISUALS.illustrations.sedation,
    alt: 'המחשת טיפול שיניים בסדציה עמוקה תחת פיקוח רפואי',
    zoomEdge: true,
  },
  {
    index: '07',
    slug: '/zirconia-crowns',
    title: 'כתרי זירקוניה',
    subtitle: 'שחזורים אסתטיים חזקים בעלי שקיפות טבעית והתאמה ממוחשבת.',
    preview: BRAND_VISUALS.illustrations.zirconia,
    alt: 'הדמיית כתר זירקוניה אסתטי על גבי שן ושורש',
    fitContain: true,
  },
  {
    index: '08',
    slug: '/dental-veneers',
    title: 'ציפויי חרסינה',
    subtitle: 'שדרוג מראה החיוך בדיוק גבוה תוך שמירה מרבית על חומר השן.',
    preview: BRAND_VISUALS.illustrations.veneers,
    alt: 'הדמיית ציפויי חרסינה דקים לשיפור אסתטיקת השיניים',
    fitContain: true,
  },
  {
    index: '09',
    slug: '/clear-aligners',
    title: 'יישור שיניים שקוף',
    subtitle: 'קשתיות שקופות המותאמות אישית לאחר סריקה דיגיטלית מדויקת.',
    preview: BRAND_VISUALS.illustrations.clearAligners,
    alt: 'המחשת קשתיות שקופות ליישור שיניים דיגיטלי',
  },
] as const;

const DIGITAL_WORKFLOW = [
  {
    step: '01',
    title: 'סריקה תוך-פומית',
    text: 'מודל דיגיטלי מהיר ללא מטבעים לא נוחים.',
    image: BRAND_VISUALS.illustrations.scanner,
    alt: 'הדמיית סריקה תוך-פומית דיגיטלית במרפאת AmroDent',
  },
  {
    step: '02',
    title: 'תכנון תלת-ממדי',
    text: 'תכנון זווית ומיקום השתלים מראש על בסיס הפניה לצילום CT במכון הדמיה.',
    image: BRAND_VISUALS.illustrations.planning3d,
    alt: 'הדמיית תכנון שתלים תלת-ממדי ממוחשב',
  },
  {
    step: '03',
    title: 'ייצור ממוחשב CAD/CAM',
    text: 'דיוק גבוה בהתאמת כתרים וגשרי חרסינה וזירקוניה.',
    image: BRAND_VISUALS.illustrations.cadcam,
    alt: 'הדמיית עיצוב וייצור כתרים בטכנולוגיית CAD/CAM',
  },
] as const;

const FEATURED_ARTICLES = [
  {
    slug: '/dental-implants-jerusalem',
    title: 'השתלות שיניים בירושלים — כל מה שחשוב לדעת לפני שמתחילים',
    category: 'מדריך השתלות',
    image: BRAND_VISUALS.illustrations.titaniumBar,
    alt: 'הדמיית בר טיטניום ממוחשב לשיקום על גבי שתלים דנטליים',
  },
  {
    slug: '/bone-grafting',
    title: 'הרמת סינוס והשתלת עצם — מתי נדרש הפתרון ואיך הוא עובד',
    category: 'כירורגיה מתקדמת',
    image: BRAND_VISUALS.illustrations.boneGraft,
    alt: 'הדמיית השתלת עצם ובניית תשתית לשתל דנטלי',
  },
  {
    slug: '/digital-dentistry',
    title: 'תכנון דיגיטלי תלת-ממדי: איך טכנולוגיה מעלה את הדיוק והנוחות',
    category: 'חדשנות קלינית',
    image: '/media/images/clinic-6.jpg',
    alt: 'עמדת התכנון הדיגיטלי במרפאת AmroDent במושבה הגרמנית',
  },
  {
    slug: '/dental-implant-prices',
    title: 'ממה מורכב מחיר השתלת שיניים ואיך בוחרים נכון?',
    category: 'שקיפות ועלויות',
    image: '/media/images/clinic-1.jpg',
    alt: 'חדר הייעוץ הפרטי והשקוף במרפאת AmroDent ירושלים',
  },
] as const;

const SECONDARY_LINKS = [
  {slug: '/wisdom-tooth-extraction', label: 'עקירת שן בינה כלואה'},
  {slug: '/digital-dentistry', label: 'מדריך לרפואת שיניים דיגיטלית'},
  {slug: '/dental-implant-prices', label: 'מידע על עלויות השתלות'},
  {slug: '/emergency-dentist-jerusalem', label: 'חירום בירושלים'},
  {slug: '/articles', label: 'לכל המדריכים'},
] as const;

const JOURNEY_STEPS = [
  {step: '01', title: 'פגישת היכרות', text: 'הקשבה שקטה לצרכים ולחששות.'},
  {step: '02', title: 'אבחון ותכנון', text: 'סריקה תוך-פומית והפניה לצילום CT לפי צורך.'},
  {step: '03', title: 'שקיפות מלאה', text: 'חלופות, לוח זמנים ועלויות ברורות.'},
  {step: '04', title: 'ביצוע מוקפד', text: 'טיפול מבוקר בתנאים סטריליים.'},
  {step: '05', title: 'מעקב ותחזוקה', text: 'ליווי ארוך טווח לשמירה על השיקום.'},
] as const;

export function HomePage({onNavigate, onBookClick}: HomePageProps) {
  const homeData = PAGE_BY_SLUG['/'];
  const [showHeroQuote, setShowHeroQuote] = useState(true);
  const [activeDoctorVideo, setActiveDoctorVideo] = useState<'interview' | 'talk'>('interview');

  function go(e: React.MouseEvent<HTMLAnchorElement>, slug: string) {
    e.preventDefault();
    onNavigate(slug);
  }

  function scrollToClinicVideo() {
    const el = document.getElementById('clinic-video-section');
    if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  return (
    <div className="bg-[#F5F0E8] text-[#161412]">
      {/* 1. EXACT LITERAL HERO BANNER REQUESTED BY USER */}
      <section className="relative bg-gradient-to-b from-[#2A221D] via-[#1B1511] to-[#EFE3D4] overflow-hidden">
        {/* Accessible semantic H1 for Jerusalem SEO */}
        <h1 className="font-display text-center text-lg sm:text-2xl font-medium text-[#F7F4EE] px-4 py-3">{homeData.h1}</h1>

        {/* Full-bleed exact visual stage */}
        <div className="relative w-full max-w-[1672px] mx-auto bg-[#2B231E]">
          <div className="relative w-full aspect-[1672/941]">
            <ResponsiveImage
              src="/media/brand/hero-banner-fixed.jpg?v=2"
              sizes="(max-width: 1672px) 100vw, 1672px"
              alt="חיוך חדש בביטחון מלא — מרפאת השיניים AmroDent, ד״ר סעדאללה עמרו, המושבה הגרמנית ירושלים"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover block select-none"
            />

            {/* Exact pixel-aligned interactive overlay over "צפו בסרטון על המרפאה" */}
            <button
              type="button"
              onClick={scrollToClinicVideo}
              aria-label="צפו בסרטון על המרפאה"
              className="absolute left-[5.5%] top-[76%] w-[19.6%] h-[6.8%] rounded-full cursor-pointer transition-all duration-200 hover:bg-[#FFFFFF]/10 hover:ring-1 hover:ring-[#F6D9BE]/65 focus-visible:ring-2 focus-visible:ring-[#F6D9BE]"
            />

            {/* Exact pixel-aligned interactive overlay over "קביעת תור אונליין" */}
            <button
              type="button"
              onClick={onBookClick}
              aria-label="בקשה לתיאום פגישת ייעוץ במרפאת AmroDent"
              className="absolute left-[26.3%] top-[76%] w-[18.6%] h-[6.8%] rounded-full cursor-pointer transition-all duration-200 hover:bg-[#FFFFFF]/12 hover:ring-1 hover:ring-[#F6D9BE]/80 focus-visible:ring-2 focus-visible:ring-[#F6D9BE]"
            />
          </div>

          {/* The doctor's existing message, animated independently of the hero photograph. */}
          {showHeroQuote && (
            <aside className="hero-doctor-quote" dir="rtl" aria-label="מסר אישי מד״ר עמרו">
              <button
                type="button"
                onClick={() => setShowHeroQuote(false)}
                aria-label="סגירת המסר האישי"
                className="hero-doctor-quote-close"
              >
                <X size={18} aria-hidden="true" />
              </button>
              <span className="hero-doctor-quote-mark" aria-hidden="true">״</span>
              <blockquote className="hero-doctor-quote-text">
                המטרה שלי היא לא רק לטפל בשיניים – אלא להחזיר לכם את איכות החיים, הביטחון והחיוך שאתם מגדירים.
              </blockquote>
              <div className="hero-doctor-quote-signature">
                <ResponsiveImage
                  src={BRAND_VISUALS.signature}
                  sizes="100px"
                  alt="חתימת ד״ר עמרו"
                  className="hero-doctor-quote-ink w-auto h-12 sm:h-14 object-contain"
                />
                <span>ד״ר עמרו</span>
              </div>
            </aside>
          )}
        </div>

        {/* Mobile-only large thumb-friendly real action buttons directly below the artwork */}
        <div className="md:hidden bg-gradient-to-b from-[#1E1713] to-[#2B2019] px-4 py-4 space-y-3 border-t border-[#E5B08B]/20">
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={onBookClick}
              className="btn-copper-glow w-full px-6 py-3.5 rounded-full inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#FFFFFF] cursor-pointer"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>בקשה לתיאום ייעוץ</span>
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={scrollToClinicVideo}
                className="glass-dark px-4 py-3 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#F5F0E8] cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-[#E5B08B]" aria-hidden="true" />
                <span>סרטון המרפאה</span>
              </button>
              {SITE_CONFIG.whatsappHref && (
                <a
                  href={SITE_CONFIG.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackNonPiiEvent('whatsapp_click', {pagePath: '/', placement: 'hero_mobile'})}
                  className="glass-dark px-4 py-3 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#F5F0E8]"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#E5B08B]" aria-hidden="true" />
                  <span>וואטסאפ מהיר</span>
                </a>
              )}
            </div>
          </div>
        </div>

      </section>

      <ConsentBanner />

      <StartingPoints />

      {/* Clinic promo */}
      <section id="clinic-video-section" className="relative scroll-mt-24 bg-gradient-to-b from-[#211914] via-[#302219] to-[#211914] px-4 sm:px-6 py-8 md:py-14">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="text-center space-y-2">
            <p className="text-[11px] tracking-[0.25em] text-[#D9AD87]">AMRODENT · JERUSALEM</p>
            <h2 className="font-display text-2xl md:text-4xl font-medium text-[#F7F4EE]">הכירו את מרפאת AmroDent</h2>
            <p className="text-xs md:text-sm text-[#E8DFD0]/80">רפואת שיניים מתקדמת באווירה אישית</p>
          </div>
          <div className="rounded-[24px] p-2 sm:p-3 bg-gradient-to-br from-[#E5B08B]/40 via-[#FFFFFF]/5 to-[#B87345]/30 border border-[#E5B08B]/40 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6)] backdrop-blur-xl">
            <ClinicVideoPlayer video={CLINIC_VIDEOS.clinicPromo} theme="dark" compactCaption />
          </div>
          <button type="button" onClick={onBookClick} className="btn-copper-glow w-full sm:w-auto mx-auto flex items-center justify-center gap-2 px-8 py-4 rounded-full text-sm font-semibold text-white cursor-pointer">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            לתיאום פגישת ייעוץ
          </button>
        </div>
      </section>

      <section className="bg-gradient-to-b from-[#211914] to-[#EFE3D4]">
        {/* FLOATING FROSTED GLASS 4-METRIC TRUST BAR (100% Verified Facts) */}
        <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-6 md:pt-5 md:pb-8">
          <div className="glass-trust-bar rounded-2xl md:rounded-full px-4 py-5 sm:px-8 sm:py-5 grid grid-cols-2 md:grid-cols-4 gap-y-5 md:gap-y-0 md:divide-x md:divide-x-reverse md:divide-[#F5F0E8]/18 text-center">
            {TRUST_METRICS.map((metric) => (
              <div key={metric.label} className="px-2 sm:px-4 space-y-1">
                <p className="font-display text-2xl sm:text-3xl md:text-4xl font-medium tabular-nums bg-gradient-to-b from-[#F7E5D2] to-[#D48D60] bg-clip-text text-transparent leading-none">
                  {metric.value}
                </p>
                <p className="text-[11px] sm:text-xs text-[#F0E9DF]/85 leading-snug">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. MEET THE DOCTOR — SWISS MEDICAL EDITORIAL GLASS ("מאחורי כל חיוך, יש אדם.") */}
      <section className="relative bg-gradient-to-b from-[#EFE3D4] via-[#F5EDE2] to-[#EFE5D8] py-8 md:py-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[440px] h-[440px] rounded-full bg-[#C87A4A]/12 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 -left-16 w-[380px] h-[380px] rounded-full bg-[#D9BD91]/18 blur-[120px]"
        />
        <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 space-y-14 md:space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Frosted Glass Double-Arch Portrait over Clean Sunlit German Colony / Emek Refaim Backdrop */}
            <div className="lg:col-span-5 flex justify-center lg:justify-start">
              <div className="glass-portrait-frame w-full max-w-[290px] sm:max-w-[360px] lg:max-w-[420px] arch-frame p-2.5 sm:p-3">
                <div className="w-full aspect-[4/5] arch-frame overflow-hidden bg-[#2A2018] relative flex items-end justify-center pt-10 ring-1 ring-[#D9BD91]/35">
                  {/* Sunlit historic Emek Refaim / German Colony Jerusalem stone facade — natural depth, zero harsh scratches */}
                  <ResponsiveImage
                    src={BRAND_VISUALS.germanColonyBackdrop}
                    sizes="(max-width: 639px) 270px, (max-width: 1023px) 336px, 396px"
                    alt="אווירת המושבה הגרמנית ועמק רפאים בירושלים"
                    loading="lazy"
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-[center_42%] blur-[0.8px] scale-[1.03] brightness-[0.94] contrast-[1.04] saturate-[0.9]"
                  />
                  {/* Soft warm daylight-to-espresso depth vignette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FAF3E8]/14 via-[#2F2219]/16 to-[#160F0A]/86"
                  />
                  {/* Natural golden studio halo behind Dr. Amro for clean foreground separation */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[18%] inset-x-[14%] h-[52%] rounded-full bg-[#FCE9CE]/24 blur-3xl"
                  />
                  {/* Subtle radial edge vignette so the portrait feels photographed inside the arch */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(18,12,8,0.42)_100%)]"
                  />

                  <ResponsiveImage
                    src={DOCTOR_PORTRAIT.heroTransparentCutout}
                    sizes="(max-width: 639px) 249px, (max-width: 1023px) 310px, 365px"
                    alt={DOCTOR_PORTRAIT.altHe}
                    loading="lazy"
                    className="relative z-10 w-[92%] h-auto max-h-[89%] object-contain object-bottom block brightness-[0.98] contrast-[1.03] saturate-[0.96] drop-shadow-[0_20px_36px_rgba(18,12,8,0.48)]"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#16100B]/92 via-[#16100B]/48 to-transparent z-20"
                  />
                  <div className="absolute bottom-4 inset-x-4 z-30 flex items-center justify-center">
                    <span className="glass-dark-subtle rounded-full px-4 py-1.5 text-[10px] sm:text-[11px] tracking-wide text-[#F6E4CE] inline-flex items-center gap-1.5 border border-[#E5B08B]/28">
                      <MapPin className="w-3 h-3 text-[#E5B08B] shrink-0" aria-hidden="true" />
                      <span>עמק רפאים · המושבה הגרמנית, ירושלים</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6 max-w-2xl mx-auto lg:mx-0">
              <div className="space-y-3 text-center lg:text-right">
                <p className="inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#7F3E22] font-semibold">
                  <span className="w-5 h-px bg-[#B47848]/70 hidden sm:inline-block" aria-hidden="true" />
                  <span>הכירו את הרופא</span>
                  <span className="w-5 h-px bg-[#B47848]/70 sm:hidden" aria-hidden="true" />
                </p>
                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-medium text-[#161412] leading-[1.16]">
                  מאחורי כל חיוך, <span className="text-[#A6532F]">יש אדם.</span>
                </h2>
                <p className="text-sm md:text-base text-[#5A4F46] leading-[1.85] max-w-xl mx-auto lg:mx-0">
                  {SITE_CONFIG.doctorNameHe} — רופא שיניים ומייסד מרפאת AmroDent במושבה הגרמנית בירושלים, עם ניסיון קליני של כ-12 שנה בהשתלות שיניים, שיקום הפה ואסתטיקה דנטלית.
                </p>
              </div>

              {/* Clean Structured Glass Credential Strip */}
              <div className="glass-editorial rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-7 text-center sm:text-right">
                <div className="flex flex-col items-center sm:items-start shrink-0 sm:pl-7 sm:border-l border-[#D9BD91]/55">
                  <span className="font-display text-4xl sm:text-5xl font-medium text-[#A6532F] tabular-nums leading-none">
                    12
                  </span>
                  <span className="text-xs font-medium text-[#242321] mt-1.5 whitespace-nowrap">
                    שנות ניסיון קליני
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#544A41] leading-[1.75] pt-3 sm:pt-0 border-t sm:border-t-0 border-[#D9BD91]/40">
                  {SITE_CONFIG.educationHe}
                  <span className="block mt-2">
                    רישיון רופא שיניים מס׳ <bdi>{SITE_CONFIG.dentalLicense}</bdi>
                    {' · '}<a href={SITE_CONFIG.ministryLicenseUrl} className="underline underline-offset-4 text-[#7F3E22]">בדיקת רישיון במאגר משרד הבריאות</a>
                  </span>
                </p>
              </div>

              {/* Unified Editorial Quote & Signature Glass Card */}
              <div className="glass-editorial rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-l from-transparent via-[#B47848]/65 to-transparent"
                />
                <div className="space-y-2.5 text-center sm:text-right">
                  <span
                    aria-hidden="true"
                    className="font-display text-4xl leading-none text-[#B47848]/70 block select-none h-6"
                  >
                    ״
                  </span>
                  <blockquote className="font-display text-xl sm:text-[1.6rem] md:text-[1.72rem] font-normal leading-[1.62] text-[#1D1916]">
                    אני מאמין שטיפול איכותי מתחיל בהקשבה, ביחס אישי ובאמון. חשוב לי שתרגישו שאתם בידיים טובות.
                  </blockquote>
                  <p className="font-handwritten text-base sm:text-lg text-[#8F532C] pt-1">
                    האמון שלכם הוא האחריות שלנו.
                  </p>
                </div>

                <div className="pt-5 border-t border-[#D9BD91]/45 flex flex-col sm:flex-row items-center justify-between gap-5">
                  <div className="flex flex-col items-center sm:items-start gap-1">
                    <ResponsiveImage
                      src={BRAND_VISUALS.signature}
                      sizes="90px"
                      alt="חתימת ד״ר סעדאללה עמרו"
                      className="h-12 sm:h-14 w-auto object-contain opacity-90 mix-blend-multiply"
                    />
                    <div className="text-center sm:text-right leading-tight">
                      <p className="font-display text-sm font-medium text-[#1D1916]">
                        {SITE_CONFIG.doctorNameHe}
                      </p>
                      <p dir="ltr" className="text-[11px] text-[#7A6B5D] tracking-wide mt-0.5">
                        Dr. Saadallah Amro
                      </p>
                    </div>
                  </div>

                  <a
                    href="/about-dr-amro"
                    onClick={(e) => go(e, '/about-dr-amro')}
                    className="btn-copper-glow px-6 py-3 rounded-full text-[#FFFFFF] text-xs font-medium inline-flex items-center justify-center gap-2 transition-all w-full sm:w-auto"
                  >
                    <span>הכירו את ד״ר סעדאללה עמרו, רופא שיניים בירושלים</span>
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Official Clinic Brand Posters Pair */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-[#D9BD91]/50">
            <div className="glass-editorial rounded-3xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-5">
              <div className="w-full sm:w-44 aspect-[4/5] shrink-0 rounded-2xl overflow-hidden bg-[#EFE8DD] ring-1 ring-[#D9BD91]/40">
                <ResponsiveImage
                  src={CLINIC_POSTERS.planning.src}
                  sizes="(max-width: 639px) calc(100vw - 70px), 176px"
                  alt={CLINIC_POSTERS.planning.altHe}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-2 p-2 sm:p-0 text-center sm:text-right">
                <p className="text-[11px] text-[#7F3E22] font-medium">אבחון ותכנון ממוחשב</p>
                <h3 className="font-display text-2xl font-normal text-[#161412]">
                  {CLINIC_POSTERS.planning.titleHe}
                </h3>
                <p className="text-xs leading-relaxed text-[#5A4F46]">
                  סריקה תוך-פומית וסימולציית עמדת השתל על בסיס צילום CT (בהפניה למכון הדמיה חיצוני) עוד לפני תחילת הטיפול.
                </p>
              </div>
            </div>

            <div className="glass-editorial rounded-3xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-5">
              <div className="w-full sm:w-44 aspect-[4/5] shrink-0 rounded-2xl overflow-hidden bg-[#EFE8DD] ring-1 ring-[#D9BD91]/40">
                <ResponsiveImage
                  src={CLINIC_POSTERS.complex.src}
                  sizes="(max-width: 639px) calc(100vw - 70px), 176px"
                  alt={CLINIC_POSTERS.complex.altHe}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-2 p-2 sm:p-0 text-center sm:text-right">
                <p className="text-[11px] text-[#7F3E22] font-medium">כירורגיה ושיקום מורכב</p>
                <h3 className="font-display text-2xl font-normal text-[#161412]">
                  {CLINIC_POSTERS.complex.titleHe}
                </h3>
                <p className="text-xs leading-relaxed text-[#5A4F46]">
                  פתרונות מותאמים גם במקרים של חוסר עצם, הרמת סינוס ושיקום לסת מלאה.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DEDICATED INSURANCE PARTNERS SECTION — MENORA, HAREL, PHOENIX & AUTHORIZED IMPLANTS */}
      <section
        id="insurance-section"
        className="relative scroll-mt-20 surface-obsidian-luxury text-[#F5F0E8] py-16 md:py-24 overflow-hidden border-t border-[#E5B08B]/20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[8%] w-[420px] h-[420px] rounded-full bg-[#D48D60]/18 blur-[130px]"
        />
        <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <p className="inline-flex items-center gap-2 text-xs text-[#E5B08B] tracking-wide font-medium">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>הסדרי ביטוח שיניים בירושלים</span>
                </p>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#C8764B]/26 border border-[#E5B08B]/55 text-[11px] font-semibold text-[#FBE9D4]">
                  מורשה שתלים · ירושלים
                </span>
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-normal text-[#FFFFFF] leading-tight">
                עובדים עם מנורה מבטחים, הראל והפניקס
              </h2>
              <p className="text-sm md:text-base text-[#F0E9DF]/85 leading-relaxed">
                {SITE_CONFIG.doctorNameHe} — <strong className="text-[#FFFFFF] font-semibold">מורשה שתלים בירושלים</strong> ({SITE_CONFIG.insuranceAuthorizedHe}). אנו מלווים מבוטחי מנורה מבטחים, הראל והפניקס בבדיקת הזכאות ובהסדרת המסמכים מראש בצורה פשוטה ושקופה.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              {SITE_CONFIG.whatsappHref && (
                <a
                  href={`${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent('שלום מרפאת AmroDent, אשמח לבדוק זכאות לטיפול בהסדר ביטוח (מנורה מבטחים / הראל / הפניקס).')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackNonPiiEvent('whatsapp_click', {pagePath: '/', placement: 'insurance_section'})}
                  className="btn-copper-glow px-7 py-3.5 rounded-full inline-flex items-center justify-center gap-2 text-xs font-semibold text-[#FFFFFF] whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>בדיקת זכאות ביטוחית בוואטסאפ</span>
                </a>
              )}
              <a
                href="/insurance-jerusalem"
                onClick={(e) => go(e, '/insurance-jerusalem')}
                className="px-6 py-3.5 rounded-full border border-[#E5B08B]/45 text-xs font-medium text-[#F5F0E8] hover:bg-[#FFFFFF]/10 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>למידע המלא על הסדרי הביטוח</span>
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {INSURANCE_PARTNERS.map((partner, idx) => (
              <div
                key={partner.key}
                className="glass-dark rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5 border border-[#E5B08B]/30 hover:border-[#E5B08B]/60 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] tabular-nums text-[#E5B08B] inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#D48D60]" aria-hidden="true" />
                      <span>0{idx + 1} · מורשה שתלים</span>
                    </span>
                    <span dir="ltr" className="text-[10px] tracking-[0.12em] uppercase text-[#F0E9DF]/55">
                      {partner.nameEn}
                    </span>
                  </div>
                  <div className="bg-[#FFFFFF] rounded-2xl px-5 py-4 h-24 sm:h-28 flex items-center justify-center shadow-[0_12px_28px_-14px_rgba(0,0,0,0.45)] ring-1 ring-[#F5F0E8]/40">
                    <ResponsiveImage
                      src={partner.logoSrc}
                      sizes="160px"
                      alt={partner.logoAltHe}
                      loading="lazy"
                      className="max-h-14 sm:max-h-16 w-auto h-auto max-w-full object-contain block"
                    />
                  </div>
                  <p className="font-display text-2xl font-normal text-[#FFFFFF] pt-1">
                    {partner.nameHe} — ירושלים
                  </p>
                </div>
                <p className="text-xs sm:text-sm text-[#F0E9DF]/80 leading-relaxed pt-3.5 border-t border-[#F5F0E8]/12">
                  {partner.noteHe}
                </p>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-[#F0E9DF]/65 leading-relaxed">
            * הכיסוי הביטוחי, ההשתתפות העצמית ותנאי ההסדר כפופים לפוליסה האישית של כל מטופל ולאישור חברת הביטוח הרלוונטית (מנורה מבטחים, הראל, הפניקס). הלוגואים מוצגים לצורך זיהוי חברות הביטוח בלבד והזכויות בהם שמורות לבעליהם.
          </p>
        </div>
      </section>

      {/* 4. REAL BEFORE & AFTER TRANSFORMATIONS (OBSIDIAN BRONZE GLASS GALLERY) */}
      <section className="relative surface-obsidian-luxury text-[#F5F0E8] py-16 md:py-28 border-t border-[#E5B08B]/14 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-[12%] w-[460px] h-[460px] rounded-full bg-[#D48D60]/16 blur-[140px]"
        />
        <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs text-[#E5B08B] tracking-wide font-medium">תוצאות אמיתיות מהמרפאה</p>
              <h2 className="font-display text-3xl md:text-5xl font-normal text-[#FFFFFF]">
                לפני ואחרי — חיוכים שמדברים בעד עצמם
              </h2>
              <p className="text-sm text-[#F0E9DF]/76">
                לחצו על כל מקרה לצפייה מלאה ומוגדלת בתוצאות הטיפול.
              </p>
            </div>
            <button
              type="button"
              onClick={onBookClick}
              className="btn-copper-glow px-7 py-3 rounded-full text-xs font-semibold text-[#FFFFFF] self-start md:self-auto cursor-pointer whitespace-nowrap shrink-0"
            >
              לפגישת ייעוץ אישית
            </button>
          </div>

          <BeforeAfterShowcase />
        </div>
      </section>

      {/* 4. REAL CLINIC VIDEOS STAGE (SPEAKING + OFIR BITON + IMPLANTS) */}
      <section
        id="patient-videos-section"
        className="relative bg-gradient-to-b from-[#17120F] via-[#1C1511] to-[#130F0C] text-[#F5F0E8] py-16 md:py-28 border-t border-[#E5B08B]/14 overflow-hidden"
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 space-y-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <p className="inline-flex items-center gap-2 text-xs text-[#E5B08B] tracking-wide font-medium">
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>סרטוני הסבר והיכרות מהמרפאה</span>
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-normal text-[#FFFFFF]">
                להכיר את המרפאה, הרופא והמטופלים
              </h2>
            </div>
            <div className="space-y-2">
              <p className="text-[11px] text-[#E5B08B]/85 font-medium">עקבו אחרינו ברשתות</p>
              <SocialLinksBar
                currentSlug="/"
                placement="videos_section"
                theme="dark"
                variant="pills"
              />
            </div>
          </div>

          {/* Speaking Video Switcher + 2 Symmetrical Proof Portrait Videos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
            <div className="glass-dark rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#E5B08B] font-medium">ד״ר עמרו מדבר</p>
                <div
                  className="inline-flex items-center gap-1 p-0.5 rounded-full bg-[#FFFFFF]/10"
                  role="tablist"
                  aria-label="סרטוני ד״ר עמרו"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDoctorVideo === 'interview'}
                    onClick={() => setActiveDoctorVideo('interview')}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      activeDoctorVideo === 'interview'
                        ? 'bg-[#C8764B] text-[#FFFFFF]'
                        : 'text-[#F5F0E8]/80 hover:text-[#FFFFFF]'
                    }`}
                  >
                    ריאיון
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDoctorVideo === 'talk'}
                    onClick={() => setActiveDoctorVideo('talk')}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      activeDoctorVideo === 'talk'
                        ? 'bg-[#C8764B] text-[#FFFFFF]'
                        : 'text-[#F5F0E8]/80 hover:text-[#FFFFFF]'
                    }`}
                  >
                    הסבר
                  </button>
                </div>
              </div>
              <ClinicVideoPlayer
                key={activeDoctorVideo}
                video={
                  activeDoctorVideo === 'interview'
                    ? CLINIC_VIDEOS.drAmroInterview
                    : CLINIC_VIDEOS.doctorAdditional
                }
                theme="dark"
                compactCaption
              />
            </div>

            <div className="glass-dark rounded-3xl p-5 space-y-4">
              <p className="text-xs text-[#E5B08B] text-center font-medium">
                עדות מצולמת · אופיר ביטון
              </p>
              <ClinicVideoPlayer video={CLINIC_VIDEOS.testimonialOfir} theme="dark" compactCaption />
            </div>

            <div className="glass-dark rounded-3xl p-5 space-y-4">
              <p className="text-xs text-[#E5B08B] text-center font-medium">
                סרטון קליני · השתלות שיניים
              </p>
              <ClinicVideoPlayer video={CLINIC_VIDEOS.dentalImplants} theme="dark" compactCaption />
            </div>
          </div>
        </div>
      </section>

      {/* 5. TREATMENTS SHOWCASE — 9 MATCHED VISUAL GLASS CARDS (MOBILE & DESKTOP) */}
      <section className="surface-alabaster-glow py-16 md:py-28 relative overflow-hidden">
        <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 space-y-12 md:space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs text-[#7F3E22] tracking-wide font-medium">הטיפולים שלנו</p>
              <h2 className="font-display text-3xl md:text-5xl font-normal text-[#161412]">
                טיפולי שיניים במושבה הגרמנית בירושלים
              </h2>
              <p className="text-sm text-[#5A4F46] leading-relaxed">
                בחרו טיפול כדי לקרוא על הבדיקה, החלופות והשאלות שכדאי להביא לפגישה.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5A4F46]">
              {SECONDARY_LINKS.map((link) => (
                <a
                  key={link.slug}
                  href={link.slug}
                  onClick={(e) => go(e, link.slug)}
                  className="hover:text-[#7F3E22] transition-colors underline underline-offset-4 decoration-[#DBC6B7] hover:decoration-[#A6532F]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {TREATMENT_CARDS.map((card) => (
              <a
                key={card.slug}
                href={card.slug}
                onClick={(e) => go(e, card.slug)}
                className="group glass-light rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-[#A6532F]/55 hover:shadow-[0_24px_50px_-24px_rgba(166,83,47,0.28)]"
              >
                <div
                  className={`relative aspect-[16/10] w-full overflow-hidden ${
                    'fitContain' in card && card.fitContain
                      ? 'bg-[#FAF6F0] p-3 flex items-center justify-center'
                      : 'bg-[#EAE2D3]'
                  }`}
                >
                  <ResponsiveImage
                    src={card.preview}
                    sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) 46vw, (max-width: 1400px) 30vw, 420px"
                    alt={card.alt}
                    loading="lazy"
                    className={`w-full h-full transition-transform duration-700 group-hover:scale-105 ${
                      'fitContain' in card && card.fitContain
                        ? 'object-contain'
                        : 'object-cover object-center'
                    } ${'zoomEdge' in card && card.zoomEdge ? 'scale-[1.04]' : ''}`}
                  />
                  {!('fitContain' in card && card.fitContain) && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161412]/38 via-transparent to-transparent"
                    />
                  )}
                  <span className="absolute top-3 right-3 text-[11px] tabular-nums text-[#F5F0E8] bg-[#161412]/62 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-[#F5F0E8]/18">
                    {card.index}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="font-display text-xl font-normal leading-snug text-[#161412] group-hover:text-[#7F3E22] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs leading-[1.7] text-[#5A4F46]">{card.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#DBC6B7]/60 text-xs font-medium text-[#7F3E22]">
                    <span>לפרטי הטיפול</span>
                    <ArrowLeft
                      className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </a>
            ))}
          </div>

          <p className="text-[11px] text-[#5A4F46]/80 text-center sm:text-right">
            * הדמיות הטיפולים מוצגות להמחשה בלבד ואינן מחליפות ייעוץ ואבחון רפואי אישי במרפאה.
          </p>

          {/* Compact Digital Dentistry Workflow Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
            {DIGITAL_WORKFLOW.map((item) => (
              <div key={item.step} className="glass-light rounded-2xl p-3.5 flex items-center gap-4">
                <div className="w-24 h-20 sm:w-28 sm:h-22 shrink-0 rounded-xl overflow-hidden bg-[#FAF6F0] p-1.5 flex items-center justify-center">
                  <ResponsiveImage
                    src={item.image}
                    sizes="112px"
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="space-y-1 min-w-0">
                  <span className="text-[11px] tabular-nums text-[#A6532F] font-medium">
                    שלב {item.step}
                  </span>
                  <p className="font-display text-lg font-normal text-[#161412] leading-tight">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#5A4F46] leading-relaxed">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PROFESSIONAL ARTICLES & GUIDES (MATCHING REFERENCE BOTTOM BAND) */}
      <section className="surface-ivory-blend py-16 md:py-24 border-t border-[#DBC6B7]/55">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs text-[#7F3E22] tracking-wide font-medium">מאמרים מקצועיים</p>
              <h2 className="font-display text-3xl md:text-4xl font-normal text-[#161412]">
                ידע, הסברים וטיפים חשובים לחיוך שלכם
              </h2>
            </div>
            <a
              href="/articles"
              onClick={(e) => go(e, '/articles')}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#7F3E22] border-b border-[#A6532F] pb-1 self-start sm:self-auto"
            >
              <span>לכל המאמרים</span>
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURED_ARTICLES.map((article) => (
              <a
                key={article.slug}
                href={article.slug}
                onClick={(e) => go(e, article.slug)}
                className="group glass-light rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-[#A6532F]/50"
              >
                <div
                  className={`aspect-[16/10] overflow-hidden ${
                    article.image.includes('/media/brand/')
                      ? 'bg-[#FAF6F0] p-3 flex items-center justify-center'
                      : 'bg-[#EAE2D3]'
                  }`}
                >
                  <ResponsiveImage
                    src={article.image}
                    sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) 46vw, (max-width: 1400px) 23vw, 300px"
                    alt={article.alt}
                    loading="lazy"
                    className={`w-full h-full transition-transform duration-700 group-hover:scale-105 ${
                      article.image.includes('/media/brand/') ? 'object-contain' : 'object-cover'
                    }`}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-[#A6532F] font-medium">{article.category}</span>
                    <h3 className="font-display text-lg font-normal text-[#161412] leading-snug group-hover:text-[#7F3E22] transition-colors">
                      {article.title}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-[#7F3E22] inline-flex items-center gap-1.5">
                    <span>קראו את המאמר</span>
                    <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 7. OBSIDIAN GLASS 5-STEP JOURNEY OVER SUBTLE WIREFRAME SMILE TEXTURE */}
      <section className="relative surface-obsidian-luxury text-[#F5F0E8] py-16 md:py-28 overflow-hidden">
        <ResponsiveImage
          src={BRAND_VISUALS.wireframeSmile}
          sizes="100vw"
          alt="איור קווי של חיוך ושיניים"
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.14] pointer-events-none"
        />
        <div className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 space-y-12 md:space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <p className="text-xs text-[#E5B08B] tracking-wide">הצעד הראשון</p>
              <h2 className="font-display text-3xl md:text-5xl font-normal">הדרך לחיוך שלכם</h2>
            </div>
            <button
              type="button"
              onClick={onBookClick}
              className="btn-copper-glow px-8 py-3.5 rounded-full text-xs font-semibold text-[#FFFFFF] self-start md:self-auto cursor-pointer whitespace-nowrap shrink-0"
            >
              לתיאום פגישת היכרות
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5">
            {JOURNEY_STEPS.map((stage) => (
              <div
                key={stage.step}
                className="glass-dark rounded-2xl p-5 space-y-3 transition-transform duration-300 hover:-translate-y-1"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#A6532F]/25 border border-[#D48D60]/55 text-xs tabular-nums text-[#F5F0E8]">
                  {stage.step}
                </span>
                <p className="font-display text-xl font-normal text-[#FFFFFF] pt-1">
                  {stage.title}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-[#F0E9DF]/76">{stage.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. SERENE 3x2 CLINIC GALLERY */}
      <section className="surface-ivory-blend py-16 md:py-28">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2.5">
              <p className="text-xs text-[#7F3E22] tracking-wide font-medium">המרפאה בעמק רפאים 43</p>
              <h2 className="font-display text-3xl md:text-5xl font-normal text-[#161412]">
                חללי קבלה, ייעוץ וטיפול
              </h2>
            </div>
            <a
              href="/gallery-patient-stories"
              onClick={(e) => go(e, '/gallery-patient-stories')}
              className="text-xs text-[#161412] border-b border-[#A6532F] pb-1 hover:text-[#7F3E22] transition-colors self-start md:self-auto"
            >
              לגלריה המלאה ולכל הסרטונים
            </a>
          </div>

          <GalleryLightbox
            items={CLINIC_GALLERY.filter((item) => item.category !== 'doctor')}
            mode="carousel"
          />
        </div>
      </section>

      {/* 9. OFFICIAL PDFs & FAQ */}
      <section className="surface-alabaster-glow py-16 md:py-28">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-light rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="space-y-1 pb-2 border-b border-[#DBC6B7]/70">
                <p className="inline-flex items-center gap-2 text-xs text-[#7F3E22] tracking-wide font-semibold">
                  <FileText className="w-4 h-4 text-[#A6532F]" aria-hidden="true" />
                  <span>ספריית מדריכים והנחיות למטופל</span>
                </p>
                <p className="text-xs text-[#5A4F46] leading-relaxed">
                  כל החוברות הרשמיות של מרפאת AmroDent לעיון ולהורדה ישירה (PDF).
                </p>
              </div>
              <div className="divide-y divide-[#DBC6B7]/60">
                {PATIENT_GUIDES.map((guide) => (
                  <a
                    key={guide.key}
                    href={guide.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1 transition-colors"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-medium text-[#161412] group-hover:text-[#7F3E22] transition-colors leading-snug">
                        {guide.titleHe}
                      </p>
                      <p className="text-[11px] text-[#5A4F46] leading-snug">
                        {guide.subtitleHe}
                      </p>
                      <span className="inline-block text-[10px] tabular-nums text-[#A6532F] font-medium pt-0.5">
                        {guide.pagesLabelHe}
                      </span>
                    </div>
                    <span className="mt-1 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#F5F0E8] border border-[#DBC6B7]/80 text-[#A6532F] group-hover:bg-[#A6532F] group-hover:text-[#FFFFFF] group-hover:border-[#A6532F] transition-colors shrink-0">
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 glass-light rounded-3xl p-6 sm:p-8 md:p-10 space-y-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-3xl md:text-4xl font-normal text-[#161412]">
                שאלות נפוצות
              </h2>
              <a
                href="/faq"
                onClick={(e) => go(e, '/faq')}
                className="text-xs text-[#7F3E22] border-b border-[#A6532F]/50 pb-0.5 hover:border-[#A6532F]"
              >
                לכל השאלות
              </a>
            </div>
            <FaqAccordion items={homeData.faqs} />
          </div>
        </div>
      </section>

      <section aria-labelledby="implant-planning" className="bg-[#F5F0E8] px-5 py-10 md:py-14">
        <div className="mx-auto max-w-5xl text-[#161412]">
          <h2 id="implant-planning" className="font-display text-3xl md:text-4xl">מתי אפשר לחבר גשר זמני ביום ההשתלה?</h2>
          <p className="mt-4 leading-7">במקרים מתאימים אפשר לחבר לשתלים גשר זמני ביום ההשתלה. גם אם אי אפשר להסיר אותו בבית, הוא מיועד לתקופת ההחלמה. ההחלמה נמשכת גם אחרי שיוצאים מהמרפאה, ולעיתים אורכת כמה חודשים. את מועד השיקום הסופי קובעים לפי קצב ההחלמה.</p>
          <p className="mt-5 mb-3 text-sm text-[#544A41]">שתי דוגמאות להמחשה של תכנון שיקום ללסת ללא שיניים</p>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="glass-editorial rounded-2xl p-5">
              <h3 className="text-lg font-semibold">מתי אפשר לשקול גשר זמני מיד?</h3>
              <p className="mt-2 leading-7">אם הבדיקה והתכנון מתאימים, בודקים בזמן ההשתלה את היציבות הראשונית של כל שתל. כשיש יציבות מספקת אפשר לשקול חיבור גשר זמני. לכן אי אפשר להבטיח מראש שהגשר יחובר באותו יום.</p>
              <a className="inline-block mt-3 text-sm text-[#7F3E22] underline underline-offset-4" href="https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/implant-placement-and-loading-protocols/1802">הגדרות ITI למועד ההשתלה וההעמסה</a>
            </div>
            <div className="glass-editorial rounded-2xl p-5">
              <h3 className="text-lg font-semibold">מה קורה אם צריך להמתין?</h3>
              <p className="mt-2 leading-7">אם היציבות אינה מספקת, אפשר לדחות את חיבור הגשר ולדון בפתרון זמני אחר. בפגישת הייעוץ כדאי לברר מה יקרה בתקופת ההחלמה, מתי תתקיים ביקורת ומה כלול במחיר השיקום הסופי.</p>
              <a className="inline-block mt-3 text-sm text-[#7F3E22] underline underline-offset-4" href="https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know">מדריך ה־FDA למטופלים על החלמה וסיכונים בשתלים</a>
            </div>
          </div>
          <p className="mt-5 text-sm leading-7">לפגישת ייעוץ עם {SITE_CONFIG.doctorNameHe} במרפאת AmroDent בעמק רפאים 43, המושבה הגרמנית, ירושלים, אפשר להביא צילומים קיימים ותוכנית טיפול קודמת. ההתאמה נקבעת בבדיקה אישית.</p>
          <div className="mt-3 flex flex-wrap gap-5 text-[#7F3E22] underline underline-offset-4">
            <a href="/same-day-implants">מה ההבדל בין השתלה מיידית להעמסה מיידית?</a>
            <a href="/dental-implant-prices">מה כוללת הצעת המחיר?</a>
            <a href="/editorial-policy">מדיניות עריכת המידע הרפואי</a>
          </div>
        </div>
      </section>

      {/* 10. PRIVATE CONSULTATION CONCIERGE & JERUSALEM LOCATION */}
      <section id="appointment-section" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative min-h-[460px] lg:min-h-[660px] bg-[#161412] text-[#F5F0E8] flex flex-col justify-end p-5 sm:p-8 md:p-12 overflow-hidden">
          <ClinicMediaImage
            authenticSrc={PREVIEW_IMAGES.exterior}
            fallbackSrc={PREVIEW_IMAGES.exterior}
            alt="מרפאת AmroDent במושבה הגרמנית בירושלים"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0F0E0D]/92 via-[#0F0E0D]/55 to-[#161412]/28"
          />

          <div className="relative z-10 glass-dark rounded-2xl p-6 space-y-5">
            <p className="text-xs text-[#E5B08B] tracking-wide">הגעה וניווט</p>
            <h2 className="font-display text-3xl md:text-4xl font-normal leading-tight">
              המושבה הגרמנית, ירושלים
            </h2>
            <p className="text-xs leading-relaxed text-[#F0E9DF]/85 max-w-md">
              {JERUSALEM_AREAS_NOTE}
            </p>
            <div className="space-y-2.5 text-sm pt-3 border-t border-[#F5F0E8]/18">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D48D60] shrink-0 mt-1" aria-hidden="true" />
                <span>{SITE_CONFIG.addressHe}</span>
              </p>
              <p className="flex items-center gap-2.5 text-xs text-[#F0E9DF]/85">
                <Car className="w-4 h-4 text-[#D48D60] shrink-0" aria-hidden="true" />
                <span>{SITE_CONFIG.parkingHe}</span>
              </p>
              <p className="flex flex-wrap items-center gap-3 pt-1">
                <Phone className="w-4 h-4 text-[#D48D60] shrink-0" aria-hidden="true" />
                <a
                  href={SITE_CONFIG.phoneHref}
                  onClick={() => trackNonPiiEvent('phone_click', {pagePath: '/', placement: 'contact_section'})}
                  className="tabular-nums hover:text-[#D48D60] transition-colors"
                  dir="ltr"
                >
                  {SITE_CONFIG.phoneDisplay}
                </a>
                {SITE_CONFIG.whatsappHref && (
                  <>
                    <span className="text-[#F0E9DF]/40">·</span>
                    <a
                      href={SITE_CONFIG.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackNonPiiEvent('whatsapp_click', {pagePath: '/', placement: 'contact_section'})}
                      className="tabular-nums hover:text-[#D48D60] transition-colors"
                      dir="ltr"
                    >
                      {SITE_CONFIG.whatsappDisplay}
                    </a>
                  </>
                )}
              </p>
            </div>
            <div className="pt-1">
              <SocialLinksBar
                currentSlug="/"
                placement="contact_section"
                theme="dark"
                includeDirectories
                variant="inline"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-gradient-to-br from-[#F3ECE2] via-[#ECE1D3] to-[#E6D9C9] flex items-center px-5 sm:px-6 md:px-16 lg:px-24 py-16 md:py-24 pb-24 lg:pb-24">
          <div className="w-full max-w-xl glass-light rounded-3xl p-6 sm:p-9 md:p-10 space-y-8">
            <div className="space-y-2.5">
              <p className="text-xs text-[#7F3E22] tracking-wide font-medium">פגישת ייעוץ אישית</p>
              <h3 className="font-display text-3xl md:text-5xl font-normal text-[#161412]">
                נשמח לחזור אליכם
              </h3>
              <p className="text-sm text-[#5A4F46]">
                השאירו פרטי קשר וצוות המרפאה יחזור אליכם בטווח השעות הנוח לכם.
              </p>
            </div>
            <AppointmentForm sourcePageSlug="/" theme="light" onNavigate={onNavigate} />
          </div>
        </div>
      </section>
    </div>
  );
}

