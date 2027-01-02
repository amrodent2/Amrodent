
import {Suspense, useCallback, useEffect, useState, useMemo} from 'react';
import {X, Lock} from 'lucide-react';
import {SiteLanguageContext, siteLanguage} from './siteLanguage';
import type {SitePage} from './data/types';
import {SiteHeader} from './components/SiteHeader';
import {SiteFooter} from './components/SiteFooter';
import {HomePage} from './components/HomePage';
import {InnerPageView, NotFoundView} from './components/InnerPageView';
import {MobileActionBar} from './components/MobileActionBar';
import {FloatingWhatsApp} from './components/FloatingWhatsApp';
import {SeoHead} from './components/SeoHead';
import {AppointmentForm} from './components/AppointmentForm';
import {
  captureUtmParams,
  initTrackingScriptsIfConfigured,
  trackNonPiiEvent
} from './lib/analytics';

function normalizePathname(raw: string): string {
  if (!raw || raw === '/') return '/';
  const clean = raw.replace(/\/+$/, '');
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export default function App({initialPath, englishPages}: {initialPath?: string; englishPages?: Record<string,SitePage>}) {
  const lang=useMemo(()=>siteLanguage(englishPages),[englishPages]);
  const {en,t,pages,href}=lang;
  const [pathname, setPathname] = useState<string>(() =>
    initialPath !== undefined ? normalizePathname(initialPath) : typeof window !== 'undefined'
      ? normalizePathname(window.location.pathname)
      : '/'
  );

  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/crm' || pathname === '/staff') window.location.replace('/crm-full/');
  }, [pathname]);

  const page = pages[pathname];
  const isNotFound = !page;
  const fallbackPage = page || pages['/'];

  useEffect(() => {
    captureUtmParams();
    if (!en) initTrackingScriptsIfConfigured();
  }, [en]);

  useEffect(() => {
    if (en) return;
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
      window.scrollTo({top: 0, behavior: 'auto'});
    };

    window.addEventListener('popstate', onPopState);

    return () =>
      window.removeEventListener('popstate', onPopState);
  }, [en]);

  useEffect(() => {
    if (!isNotFound && !en) {
      trackNonPiiEvent('page_view', {pagePath: pathname});
    }
  }, [pathname, isNotFound, en]);

  useEffect(() => {
    if (!bookingModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBookingModalOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () =>
      document.removeEventListener('keydown', onKeyDown);
  }, [bookingModalOpen]);

  const navigate = useCallback((rawSlug: string) => {
    if (en) {
      // Direct navigation preserves the canonical English document and its metadata.
      window.location.assign(href(rawSlug));
      return;
    }
    const next = normalizePathname(rawSlug);

    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }

    setPathname(next);
    setBookingModalOpen(false);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, [en, href]);

  const handleBookClick = useCallback(() => {
    const target = document.querySelector<HTMLElement>('#appointment-section [data-booking-panel]') || document.getElementById('appointment-section');

    if (target) {
      // Resolve offscreen section heights before jumping past them.
      const home = target.closest<HTMLElement>('.clinic-home');
      if (home) home.dataset.measured = 'true';
      target.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
    } else {
      setBookingModalOpen(true);
    }
  }, []);

  return (
    <SiteLanguageContext.Provider value={lang}>
    <div
      dir={en?'ltr':'rtl'}
      className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#191919]"
    >

      {/* AmroDent CRM Button Animation */}
      <style>{`
        @keyframes amrodentCrmGlow {
          0%, 100% {
            box-shadow:
              0 0 3px rgba(197, 141, 101, 0.2);
            border-color: #A6532F;
            background-color: #161412;
          }

          50% {
            box-shadow:
              0 0 12px rgba(197, 141, 101, 0.85),
              0 0 24px rgba(197, 141, 101, 0.4),
              inset 0 0 8px rgba(197, 141, 101, 0.2);
            border-color: #E8B68D;
            background-color: #352419;
          }
        }

        .amrodent-crm-button {
          animation: amrodentCrmGlow 2s ease-in-out infinite;
          transition: background-color 0.3s ease,
                      color 0.3s ease;
        }

        .amrodent-crm-button:hover,
        .amrodent-crm-button:focus-visible {
          animation: none;
          background-color: #A6532F;
          color: #FFFFFF;
          box-shadow: 0 0 18px rgba(197, 141, 101, 0.7);
        }

        @media (prefers-reduced-motion: reduce) {
          .amrodent-crm-button {
            animation: none;
          }
        }
      `}</style>

      {!en && <SeoHead
        page={fallbackPage}
        isNotFound={isNotFound}
      />}

      <SiteHeader
        currentSlug={pathname}
        onNavigate={navigate}
        onBookClick={handleBookClick}
      />

      <main id="main-content" className="flex-1">

        {isNotFound ? (
          <NotFoundView onNavigate={navigate} />
        ) : pathname === '/' ? (
          <HomePage
            onNavigate={navigate}
            onBookClick={handleBookClick}
          />
        ) : (
          <Suspense fallback={null}>
            <InnerPageView
              page={page}
              onNavigate={navigate}
              onBookClick={handleBookClick}
            />
          </Suspense>
        )}

      </main>

      <Suspense fallback={null}>
        <SiteFooter currentSlug={pathname} onNavigate={navigate} />
      </Suspense>

      {/* AmroDent CRM - Management Entrance */}
      <div className="bg-[#161412] text-center px-4 pt-6 pb-28 md:pb-6">

        <a
          href="/crm-full/"
          target="_blank"
          rel="noopener noreferrer nofollow"
          aria-label={t("כניסת מנהלים | CRM AmroDent","Staff sign-in | CRM AmroDent")}
          className="amrodent-crm-button inline-flex items-center justify-center gap-3 border border-[#A6532F] text-[#E8B68D] px-7 py-3 rounded-lg text-sm font-medium cursor-pointer"
        >
          <Lock
            className="w-4 h-4"
            aria-hidden="true"
          />

          <span>{t("כניסת מנהלים | CRM","Staff sign-in | CRM")}</span>
        </a>

        <p className="text-[10px] text-[#A99B8D] mt-3 tracking-widest">
          AMRODENT MANAGEMENT SYSTEM
        </p>

      </div>

      <MobileActionBar
        currentSlug={pathname}
        onBookClick={handleBookClick}
      />

      <FloatingWhatsApp
        currentSlug={pathname}
      />


      {/* Accessible Appointment Modal */}
      {bookingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("תיאום פגישת ייעוץ במרפאת AmroDent","Request a consultation at AmroDent")}
          className="fixed inset-0 z-50 bg-[#101010]/80 flex items-center justify-center p-4"
          onClick={() => setBookingModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#F7F4EE] border border-[#DCD3C4] p-6 md:p-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-6">

              <div>
                <p className="text-xs text-[#93562E] font-medium">
                  {t("AmroDent · המושבה הגרמנית","AmroDent · German Colony")}
                </p>

                <h2 className="font-display text-2xl md:text-3xl font-medium text-[#101010] mt-1">
                  {t("לתיאום פגישת ייעוץ","Request a consultation")}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                aria-label={t("סגירת חלון תיאום תור","Close consultation form")}
                className="w-10 h-10 inline-flex items-center justify-center text-[#191919] hover:text-[#93562E] cursor-pointer"
              >
                <X
                  className="w-5 h-5"
                  aria-hidden="true"
                />
              </button>

            </div>

            <AppointmentForm
              sourcePageSlug={pathname}
              theme="light"
              onNavigate={navigate}
            />

          </div>
        </div>
      )}

    </div>
    </SiteLanguageContext.Provider>
  );
}
