import {useSiteLanguage} from '../siteLanguage';
import {MapPin, Phone} from 'lucide-react';
import {OfficialLogo} from './OfficialLogo';
import {SocialLinksBar} from './SocialLinksBar';
import {FOOTER_NAV_GROUPS} from '../data/allPages';
import {SITE_CONFIG} from '../config/siteConfig';
import {trackNonPiiEvent} from '../lib/analytics';

interface SiteFooterProps {
  currentSlug: string;
  onNavigate: (slug: string) => void;
}

export function SiteFooter({currentSlug, onNavigate}: SiteFooterProps) {
  const {en, t, href, pages} = useSiteLanguage();
  const groupNames = ['Implants and surgery', 'Restorative and cosmetic care', 'Treatments and comfort', 'Clinic information'];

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
          <div className="lg:col-span-4 glass-dark rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-7 text-center lg:text-start">
            <div className="space-y-5">
              <a
                href={href('/')}
                onClick={(e) => handleNav(e, '/')}
                className="inline-flex justify-center lg:justify-start"
                aria-label={t('דף הבית AmroDent', 'AmroDent home')}
              >
                <OfficialLogo tone="light" variant="stacked" />
              </a>
              <p className="text-sm text-[#E8DFD0]/82 leading-[1.8] max-w-sm mx-auto lg:mx-0">
                {t(
                  `מרפאת השיניים של ${SITE_CONFIG.doctorNameHe} במושבה הגרמנית בירושלים. השתלות שיניים, כירורגיית פה מתקדמת ושיקום הפה בגישה אישית ודיגיטלית.`,
                  `${SITE_CONFIG.doctorNameEn} offers dental implants, oral surgery and restorative care with digital planning in Jerusalem’s German Colony.`
                )}
              </p>
            </div>

            <div className="pt-5 border-t border-[#F5F0E8]/12 space-y-3.5 text-sm text-[#F0E9DF]/92 text-start">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#B47848]/18 border border-[#E5B08B]/30 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E5B08B]" aria-hidden="true" />
                </span>
                <div className="space-y-0.5 min-w-0">
                  <p className="leading-snug">{t(SITE_CONFIG.addressHe, '43 Emek Refaim Street, Entrance B, 2nd floor, German Colony, Jerusalem')}</p>
                  <p className="leading-snug">{t(SITE_CONFIG.hoursSummaryHe, 'Sun, Mon, Wed and Thu, 9 a.m. to 5 p.m. by appointment')}</p>
                  <p className="text-xs text-[#E8DFD0]/65">{t(SITE_CONFIG.parkingHe, 'Patient parking is available.')}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#B47848]/18 border border-[#E5B08B]/30 flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 text-[#E5B08B]" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                  <a
                    href={SITE_CONFIG.phoneHref}
                    onClick={() => !en && trackNonPiiEvent('phone_click', {pagePath: currentSlug, placement: 'footer'})}
                    className="tabular-nums hover:text-[#E5B08B] transition-colors font-medium"
                    dir="ltr"
                  >
                    {t(SITE_CONFIG.phoneDisplay, '+972 2 651 0251')}
                  </a>
                  {SITE_CONFIG.whatsappHref && (
                    <>
                      <span className="text-[#E8DFD0]/35" aria-hidden="true">·</span>
                      <a
                        href={SITE_CONFIG.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => !en && trackNonPiiEvent('whatsapp_click', {pagePath: currentSlug, placement: 'footer'})}
                        className="tabular-nums hover:text-[#5CE08C] transition-colors font-medium"
                        dir="ltr"
                      >
                        {t(SITE_CONFIG.whatsappDisplay || '', '+972 52 893 2004')}
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#F5F0E8]/12 space-y-3">
              <p className="text-[11px] tracking-wide text-[#E5B08B]/90 font-medium">
                {t('עקבו אחרינו ומצאו אותנו', 'Find and follow AmroDent')}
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
              {FOOTER_NAV_GROUPS.map((group, index) => (
                <div key={group.title} className="space-y-4">
                  <p className="font-body text-xs font-semibold text-[#E5B08B] pb-2 border-b border-[#D9BD91]/20 tracking-wide">
                    {t(group.title, groupNames[index])}
                  </p>
                  <ul className="space-y-2.5 text-sm">
                    {group.slugs.filter((slug) => slug !== '/privacy' && slug !== '/accessibility').map((slug) => {
                      const target = pages[slug];
                      if (!target) return null;
                      return (
                        <li key={slug}>
                          <a
                            href={href(slug)}
                            onClick={(e) => handleNav(e, slug)}
                            className={`transition-colors leading-snug block ${
                              currentSlug === slug
                                ? 'text-[#FFFFFF] underline underline-offset-4 decoration-[#E5B08B]'
                                : 'text-[#E8DFD0]/74 hover:text-[#FFFFFF]'
                            }`}
                          >
                            {slug === '/full-mouth-rehabilitation-jerusalem' ? t('שיקום הפה המלא בירושלים', 'Full-mouth rehabilitation in Jerusalem') : target.navLabel}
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
        <div className="pt-6 border-t border-[#F5F0E8]/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8DFD0]/62 text-center sm:text-start">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brandEn} {t(`— ${SITE_CONFIG.brandHe} · כל הזכויות שמורות`, '· All rights reserved')}
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2">
            <a href={SITE_CONFIG.postOpPdfUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              {t('מדריך החלמה (PDF)', 'Recovery guide (PDF in Hebrew)')}
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href={SITE_CONFIG.brochurePdfUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              {t('חוברת המרפאה (PDF)', 'Clinic brochure (PDF in Hebrew)')}
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href={href('/privacy')} onClick={(e) => handleNav(e, '/privacy')} className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              {t('מדיניות פרטיות', 'Privacy policy')}
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href={href('/privacy#meta-privacy')} className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              {t('העדפות מדידה', 'Measurement preferences')}
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href={href('/accessibility')} onClick={(e) => handleNav(e, '/accessibility')} className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              {t('הצהרת נגישות', 'Accessibility statement')}
            </a>
            <span className="text-[#E8DFD0]/30" aria-hidden="true">·</span>
            <a href="/sitemap.xml" className="hover:text-[#F5F0E8] underline underline-offset-4 decoration-[#D9BD91]/35">
              {t('מפת אתר', 'Site map')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
