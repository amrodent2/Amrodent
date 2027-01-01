import {useSiteLanguage} from '../siteLanguage';
import {englishPath} from '../data/languages';
import {useEffect, useState} from 'react';
import {Menu, X, Phone} from 'lucide-react';
import {OfficialLogo} from './OfficialLogo';
import {SITE_CONFIG} from '../config/siteConfig';
import {FOOTER_NAV_GROUPS} from '../data/allPages';
import {trackNonPiiEvent} from '../lib/analytics';

interface SiteHeaderProps {
  currentSlug: string;
  onNavigate: (slug: string) => void;
  onBookClick: () => void;
}

const DESKTOP_NAV_LINKS = [
  {slug: '/dental-implants-jerusalem', label: 'השתלות', english: 'Implants'},
  {slug: '/full-mouth-rehabilitation-jerusalem', label: 'שיקום הפה', english: 'Restorative care'},
  {slug: '/#insurance-section', label: 'ביטוחים', english: 'Insurance'},
  {slug: '/digital-dentistry', label: 'טכנולוגיה', english: 'Technology'},
  {slug: '/about-dr-amro', label: 'אודות', english: 'About'},
  {slug: '/contact', label: 'צור קשר', english: 'Contact'},
] as const;

export function SiteHeader({currentSlug, onNavigate, onBookClick}: SiteHeaderProps) {
  const {en, t, href, pages} = useSiteLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHomeTop = currentSlug === '/' && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const groupNames = ['Implants and surgery', 'Restorative and cosmetic care', 'Treatments and comfort', 'Clinic information'];

  function handleNav(e: React.MouseEvent<HTMLAnchorElement>, slug: string) {
    e.preventDefault();
    setMenuOpen(false);
    if (slug === '/#insurance-section') {
      if (en && currentSlug !== '/') {onNavigate(slug);return;}
      if (currentSlug === '/') {
        const home = document.querySelector<HTMLElement>('.clinic-home');
        if (home) home.dataset.measured = 'true';
        document.getElementById('insurance-section')?.scrollIntoView({behavior: 'smooth', block: 'start'});
      } else {
        onNavigate('/');
        window.setTimeout(() => {
          document.getElementById('insurance-section')?.scrollIntoView({behavior: 'smooth', block: 'start'});
        }, 160);
      }
      return;
    }
    onNavigate(slug);
  }

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-500 ${
          isHomeTop
            ? 'bg-[#1D1612]/94 backdrop-blur-xl text-[#F7F4EE] border-b border-[#E8C6A5]/22 shadow-[0_10px_30px_-16px_rgba(0,0,0,0.55)]'
            : 'bg-[#F5F0E8]/88 backdrop-blur-xl text-[#161412] border-b border-[#DBC6B7]/75 shadow-[0_8px_28px_-18px_rgba(22,20,18,0.18)]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 xl:gap-6 h-[64px] md:h-[76px] px-3 sm:px-6 xl:px-12">
          {/* Zone 1: Brand mark */}
          <a
            href={href('/')}
            onClick={(e) => handleNav(e, '/')}
            className="flex items-center shrink-0"
          >
            <OfficialLogo tone={isHomeTop ? 'light' : 'dark'} />
          </a>

          {/* Zone 2: Minimal navigation */}
          <nav
            aria-label={t('ניווט ראשי', 'Main navigation')}
            className={`hidden xl:flex items-center gap-6 text-[13px] font-normal tracking-wide ${
              isHomeTop ? 'text-[#F7F4EE]/92' : 'text-[#191919]/82'
            }`}
          >
            {DESKTOP_NAV_LINKS.map((item) => {
              const active = currentSlug === item.slug;
              return (
                <a
                  key={item.slug}
                  href={href(item.slug)}
                  onClick={(e) => handleNav(e, item.slug)}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                    active
                      ? isHomeTop
                        ? 'text-[#FFFFFF] border-[#E5B08B]'
                        : 'text-[#141210] border-[#B87345]'
                      : isHomeTop
                        ? 'border-transparent hover:text-[#FFFFFF] hover:border-[#E5B08B]/65'
                        : 'border-transparent hover:text-[#141210] hover:border-[#B87345]/60'
                  }`}
                >
                  {t(item.label, item.english)}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Slender luxury action zone */}
          <div className="flex items-center gap-1 md:gap-3 shrink-0">
            <a href={en ? currentSlug : englishPath(currentSlug)}
              lang={en ? 'he' : 'en'} dir={en ? 'rtl' : 'ltr'} hrefLang={en ? 'he' : 'en'}
              className="inline-flex items-center min-h-11 px-2 text-sm font-medium underline underline-offset-4"
              aria-label={en ? 'גרסה עברית של העמוד' : 'English version of this page'}>{en ? 'עברית' : 'English'}</a>
            <a
              href={SITE_CONFIG.phoneHref}
              onClick={() => !en && trackNonPiiEvent('phone_click', {pagePath: currentSlug, placement: 'header'})}
              className={`hidden md:inline-flex items-center gap-2 text-[13px] tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                isHomeTop
                  ? 'text-[#F7F4EE]/95 hover:text-[#E5B08B] px-3.5 py-1.5 rounded-full border border-[#F5F0E8]/20 bg-[#FFFFFF]/[0.05]'
                  : 'text-[#191919]/85 hover:text-[#8F532C]'
              }`}
              aria-label={t(`חיוג למרפאה במספר ${t(SITE_CONFIG.phoneDisplay, '+972 2 651 0251')}`, 'Call AmroDent at +972 2 651 0251')}
            >
              <Phone className="w-3.5 h-3.5 text-[#D48D60]" aria-hidden="true" />
              <span dir="ltr">{t(SITE_CONFIG.phoneDisplay, '+972 2 651 0251')}</span>
            </a>

            <button
              type="button"
              onClick={onBookClick}
              className={`hidden sm:inline-flex items-center justify-center px-5 py-2 text-[12px] font-medium tracking-wide transition-all whitespace-nowrap shrink-0 cursor-pointer rounded-full ${
                isHomeTop
                  ? 'btn-copper-glow text-[#FFFFFF]'
                  : 'border border-[#141210] bg-[#141210] text-[#F7F4EE] hover:bg-[#A6532F] hover:border-[#A6532F]'
              }`}
            >
              {t('לתיאום ייעוץ', 'Request a call')}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-site-menu"
              aria-label={menuOpen ? t('סגירת תפריט', 'Close menu') : t('פתיחת תפריט ניווט', 'Open menu')}
              className={`xl:hidden inline-flex items-center justify-center w-11 h-11 transition-colors shrink-0 cursor-pointer ${
                isHomeTop ? 'text-[#F7F4EE]' : 'text-[#191919]'
              }`}
            >
              {menuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Luxury Fullscreen Navigation Drawer */}
      {menuOpen && (
        <div
          id="mobile-site-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t('תפריט האתר המלא', 'Site navigation')}
          className="fixed inset-0 z-50 bg-[#0F0E0D] text-[#F7F4EE] overflow-y-auto"
        >
          <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-5 flex items-center justify-between border-b border-[#F7F4EE]/12">
            <a href={href('/')} onClick={(e) => handleNav(e, '/')} aria-label={t('דף הבית AmroDent', 'AmroDent home')}>
              <OfficialLogo tone="light" />
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={t('סגירת תפריט', 'Close menu')}
              className="w-11 h-11 inline-flex items-center justify-center text-[#F7F4EE] hover:text-[#B87345] cursor-pointer"
            >
              <X className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 space-y-12">
            <div className="flex flex-wrap items-center gap-6 pb-8 border-b border-[#F7F4EE]/12">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onBookClick();
                }}
                className="px-7 py-3.5 bg-[#B87345] text-[#FFFFFF] text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t('לתיאום פגישת ייעוץ', 'Request a consultation')}
              </button>
              <a
                href={SITE_CONFIG.phoneHref}
                onClick={() => !en && trackNonPiiEvent('phone_click', {pagePath: currentSlug, placement: 'mobile_menu'})}
                className="inline-flex items-center gap-2 text-base tabular-nums text-[#F5F0E8]"
              >
                <Phone className="w-4 h-4 text-[#D48D60]" aria-hidden="true" />
                <span dir="ltr">{t(SITE_CONFIG.phoneDisplay, '+972 2 651 0251')}</span>
              </a>
              {SITE_CONFIG.whatsappHref && (
                <a
                  href={SITE_CONFIG.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => !en && trackNonPiiEvent('whatsapp_click', {pagePath: currentSlug, placement: 'mobile_menu'})}
                  className="inline-flex items-center gap-2 text-sm text-[#D48D60] border-b border-[#D48D60]/50 pb-0.5"
                >
                  <span>{t('וואטסאפ', 'WhatsApp')} {t(SITE_CONFIG.whatsappDisplay || '', '+972 52 893 2004')}</span>
                </a>
              )}
              <a
                href={href('/#insurance-section')}
                onClick={(e) => handleNav(e, '/#insurance-section')}
                className="inline-flex items-center gap-2 text-sm text-[#F5F0E8] border-b border-[#F5F0E8]/35 pb-0.5"
              >
                <span>{t('הסדרי ביטוח (מנורה · הראל · הפניקס)', 'Insurance (Menora · Harel · The Phoenix)')}</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {FOOTER_NAV_GROUPS.map((group, index) => (
                <div key={group.title} className="space-y-4">
                  <p className="text-xs text-[#B87345] font-medium">{t(group.title, groupNames[index])}</p>
                  <ul className="space-y-3">
                    {group.slugs.map((slug) => {
                      const target = pages[slug];
                      if (!target) return null;
                      return (
                        <li key={slug}>
                          <a
                            href={href(slug)}
                            onClick={(e) => handleNav(e, slug)}
                            className={`block font-display text-xl transition-colors ${
                              currentSlug === slug ? 'text-[#B87345]' : 'text-[#F7F4EE]/90 hover:text-[#E8DFD0]'
                            }`}
                          >
                            {target.navLabel}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <div className="pt-8 border-t border-[#F7F4EE]/12 text-xs text-[#E8DFD0]/70 space-y-1">
              <p>{t(SITE_CONFIG.addressHe, '43 Emek Refaim Street, Entrance B, 2nd floor, German Colony, Jerusalem')}</p>
              <p>{t(SITE_CONFIG.parkingHe, 'Patient parking is available.')}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
