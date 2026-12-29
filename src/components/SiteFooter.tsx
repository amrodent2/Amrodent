import {MapPin, Phone} from 'lucide-react';
import {OfficialLogo} from './OfficialLogo';
import {SocialLinksBar} from './SocialLinksBar';
import {FOOTER_NAV_GROUPS, PAGE_BY_SLUG} from '../data/allPages';
import {SITE_CONFIG} from '../config/siteConfig';
import {trackNonPiiEvent} from '../lib/analytics';

interface SiteFooterProps {
  currentSlug: string;
  onNavigate: (slug: string) => void;
}

export function SiteFooter({currentSlug, onNavigate}: SiteFooterProps) {
  function handleNav(e: React.MouseEvent<HTMLAnchorElement>, slug: string) {
    e.preventDefault();
    onNavigate(slug);
  }

  return (
    <footer className="relative overflow-hidden surface-obsidian-luxury text-[#F7F4EE] border-t border-[#D9BD91]/25 pb-24 lg:pb-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 w-[460px] h-[460px] rounded-full bg-[#B47848]/12 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-[380px] h-[380px] rounded-full bg-[#D9BD91]/8 blur-[130px]"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12 pt-14 pb-10 md:pt-20 md:pb-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Frosted Glass Brand & Contact Card */}
          <div className="lg:col-span-4 glass-dark rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-7 text-center lg:text-right">
            <div className="space-y-5">
              <a
                href="/"
                onClick={(e) => handleNav(e, '/')}
                className="inline-flex justify-center lg:justify-start"
                aria-label="דף הבית AmroDent"
              >
                <OfficialLogo tone="light" variant="stacked" />
              </a>
              <p className="text-sm text-[#E8DFD0]/82 leading-[1.8] max-w-sm mx-auto lg:mx-0">
                מרפאת השיניים של {SITE_CONFIG.doctorNameHe} במושבה הגרמנית בירושלים. השתלות שיניים,
                כירורגיית פה מתקדמת ושיקום הפה בגישה אישית ודיגיטלית.
              </p>
            </div>

            <div className="pt-5 border-t border-[#F5F0E8]/12 space-y-3.5 text-sm text-[#F0E9DF]/92 text-right">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#B47848]/18 border border-[#E5B08B]/30 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E5B08B]" aria-hidden="true" />
                </span>
                <div className="space-y-0.5 min-w-0">
                  <p className="leading-snug">{SITE_CONFIG.addressHe}</p>
                  <p className="leading-snug">{SITE_CONFIG.hoursSummaryHe}</p>
                  <p className="text-xs text-[#E8DFD0]/65">{SITE_CONFIG.parkingHe}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#B47848]/18 border border-[#E5B08B]/30 flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 text-[#E5B08B]" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                  <a
                    href={SITE_CONFIG.phoneHref}
                    onClick={() => trackNonPiiEvent('phone_click', {pagePath: currentSlug, placement: 'footer'})}
                    className="tabular-nums hover:text-[#E5B08B] transition-colors font-medium"
                    dir="ltr"
                  >
                    {SITE_CONFIG.phoneDisplay}
                  </a>
                  {SITE_CONFIG.whatsappHref && (
                    <>
                      <span className="text-[#E8DFD0]/35" aria-hidden="true">·</span>
                      <a
                        href={SITE_CONFIG.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackNonPiiEvent('whatsapp_click', {pagePath: currentSlug, placement: 'footer'})}
                        className="tabular-nums hover:text-[#5CE08C] transition-colors font-medium"
                        dir="ltr"
                      >
                        {SITE_CONFIG.whatsappDisplay}
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#F5F0E8]/12 space-y-3">
              <p className="text-[11px] tracking-wide text-[#E5B08B]/90 font-medium">
                עקבו אחרינו ומצאו אותנו
              </p>
              <div className="flex justify-center lg:justify-start">
                <SocialLinksBar
                  currentSlug={currentSlug}
                  placement="footer"
                  theme="dark"
                  includeDirectories
                  variant="pills"
                />
              </div>
            </div>
          </div>

          {/* Frosted Glass Navigation Directory Panel */}
          <div className="lg:col-span-8 glass-dark-subtle rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-9">
              {FOOTER_NAV_GROUPS.map((group) => (
                <div key={group.title} className="space-y-4">
                  <p className="font-body text-xs font-semibold text-[#E5B08B] pb-2 border-b border-[#D9BD91]/20 tracking-wide">
                    {group.title}
                  </p>
                  <ul className="space-y-2.5 text-sm">
                    {group.slugs.filter((slug) => slug !== '/privacy' && slug !== '/accessibility').map((slug) => {
                      const target = PAGE_BY_SLUG[slug];
                      if (!target) return null;
                      return (
                        <li key={slug}>
                          <a
                            href={slug}
                            onClick={(e) => handleNav(e, slug)}
                            className={`transition-colors leading-snug block ${
                              currentSlug === slug
                                ? 'text-[#FFFFFF] underline underline-offset-4 decoration-[#E5B08B]'
                                : 'text-[#E8DFD0]/74 hover:text-[#FFFFFF]'
                            }`}
                          >
                            {slug === '/full-mouth-rehabilitation-jerusalem' ? 'שיקום הפה המלא בירושלים' : target.navLabel}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Clean Bottom Legal Bar */}
        <div className="pt-6 border-t border-[#F5F0E8]/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8DFD0]/62 text-center sm:text-right">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brandEn} — {SITE_CONFIG.brandHe} · כל הזכויות שמורות
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2">
            <a href={SITE_CONFIG.postOpPdfUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              מדריך החלמה (PDF)
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href={SITE_CONFIG.brochurePdfUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              חוברת המרפאה (PDF)
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href="/privacy" onClick={(e) => handleNav(e, '/privacy')} className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              מדיניות פרטיות
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href="/privacy#meta-privacy" className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              העדפות מדידה
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href="/accessibility" onClick={(e) => handleNav(e, '/accessibility')} className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              הצהרת נגישות
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href="/sitemap.xml" className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              מפת אתר
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

