import {useCallback, useEffect, useState} from 'react';
import {X} from 'lucide-react';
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
import {captureUtmParams, initTrackingScriptsIfConfigured, trackNonPiiEvent} from './lib/analytics';

function normalizePathname(raw: string): string {
  if (!raw || raw === '/') return '/';
  const clean = raw.replace(/\/+$/, '');
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePathname(window.location.pathname) : '/'
  );
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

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
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!isNotFound) {
      trackNonPiiEvent('page_view', {pagePath: pathname});
    }
  }, [pathname, isNotFound]);

  useEffect(() => {
    if (!bookingModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBookingModalOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [bookingModalOpen]);

  const navigate = useCallback((rawSlug: string) => {
    const next = normalizePathname(rawSlug);
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setPathname(next);
    setBookingModalOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleBookClick = useCallback(() => {
    const target = document.getElementById('appointment-section');
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    } else {
      setBookingModalOpen(true);
    }
  }, []);

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#191919]">
      <SeoHead page={fallbackPage} isNotFound={isNotFound} />

      <SiteHeader currentSlug={pathname} onNavigate={navigate} onBookClick={handleBookClick} />

      <main id="main-content" className="flex-1">
        {isNotFound ? (
          <NotFoundView onNavigate={navigate} />
        ) : pathname === '/' ? (
          <HomePage onNavigate={navigate} onBookClick={handleBookClick} />
        ) : (
          <InnerPageView page={page} onNavigate={navigate} onBookClick={handleBookClick} />
        )}
      </main>

      <SiteFooter currentSlug={pathname} onNavigate={navigate} />

      <MobileActionBar currentSlug={pathname} onBookClick={handleBookClick} />

      <FloatingWhatsApp currentSlug={pathname} />

      <ConsentBanner onNavigate={navigate} />

      {/* Accessible Appointment Modal (used on pages without inline form, e.g. Privacy or 404) */}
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
                <p className="text-xs text-[#93562E] font-medium">AmroDent · המושבה הגרמנית</p>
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
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <AppointmentForm sourcePageSlug={pathname} theme="light" onNavigate={navigate} />
          </div>
        </div>
      )}
    </div>
  );
}
