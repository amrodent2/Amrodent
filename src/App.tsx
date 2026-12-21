
import {useCallback, useEffect, useState} from 'react';
import {X, Lock} from 'lucide-react';
import {PAGE_BY_SLUG} from './data/allPages';
import {SiteHeader} from './components/SiteHeader';
import {SiteFooter} from './components/SiteFooter';
import {HomePage} from './components/HomePage';
import {InnerPageView, NotFoundView} from './components/InnerPageView';
import {MobileActionBar} from './components/MobileActionBar';
import {FloatingWhatsApp} from './components/FloatingWhatsApp';
import {ConsentBanner} from './components/ConsentBanner';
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

export default function App({initialPath}: {initialPath?: string} = {}) {
  const [pathname, setPathname] = useState<string>(() =>
    initialPath !== undefined ? normalizePathname(initialPath) : typeof window !== 'undefined'
      ? normalizePathname(window.location.pathname)
      : '/'
  );

  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/crm' || pathname === '/staff') window.location.replace('/crm-full/');
  }, [pathname]);

  const page = PAGE_BY_SLUG[pathname];
  const isNotFound = !page;
  const fallbackPage = page || PAGE_BY_SLUG['/'];

  useEffect(() => {
    captureUtmParams();
    initTrackingScriptsIfConfigured();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
      window.scrollTo({top: 0, behavior: 'auto'});
    };

    window.addEventListener('popstate', onPopState);

    return () =>
      window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!isNotFound) {
      trackNonPiiEvent('page_view', {pagePath: pathname});
    }
  }, [pathname, isNotFound]);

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
  }, []);

  const handleBookClick = useCallback(() => {
    const target = document.getElementById('appointment-section');

    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    } else {
      setBookingModalOpen(true);
    }
  }, []);

  return (
    <div
      dir="rtl"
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

      <SeoHead
        page={fallbackPage}
        isNotFound={isNotFound}
      />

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
          <InnerPageView
            page={page}
            onNavigate={navigate}
            onBookClick={handleBookClick}
          />
        )}

      </main>

      <SiteFooter
        currentSlug={pathname}
        onNavigate={navigate}
      />

      {/* AmroDent CRM - Management Entrance */}
      <div className="bg-[#161412] text-center px-4 pt-6 pb-28 md:pb-6">

        <a
          href="/crm-full/"
          target="_blank"
          rel="noopener noreferrer nofollow"
          aria-label="כניסת מנהלים למערכת AmroDent CRM"
          className="amrodent-crm-button inline-flex items-center justify-center gap-3 border border-[#A6532F] text-[#E8B68D] px-7 py-3 rounded-lg text-sm font-medium cursor-pointer"
        >
          <Lock
            className="w-4 h-4"
            aria-hidden="true"
          />

          <span>כניסת מנהלים | CRM</span>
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

      <ConsentBanner
        onNavigate={navigate}
      />

      {/* Accessible Appointment Modal */}
      {bookingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="תיאום פגישת ייעוץ במרפאת AmroDent"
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
                  AmroDent · המושבה הגרמנית
                </p>

                <h2 className="font-display text-2xl md:text-3xl font-medium text-[#101010] mt-1">
                  לתיאום פגישת ייעוץ
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                aria-label="סגירת חלון תיאום תור"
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
  );
}
