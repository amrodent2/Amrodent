import {useSiteLanguage} from '../siteLanguage';
import {MessageCircle} from 'lucide-react';
import {SITE_CONFIG} from '../config/siteConfig';
import {trackNonPiiEvent} from '../lib/analytics';

interface FloatingWhatsAppProps {
  currentSlug: string;
}

/**
 * Animated floating WhatsApp CTA wired directly to AmroDent's verified mobile/WhatsApp line (052-8932004).
 * Positioned safely above the mobile sticky action bar and opposite the consent banner so nothing overlaps.
 */
export function FloatingWhatsApp({currentSlug}: FloatingWhatsAppProps) {
  const {en, t} = useSiteLanguage();
  if (!SITE_CONFIG.whatsappHref) return null;

  const message = encodeURIComponent(
    t('שלום מרפאת AmroDent, אשמח לקבל פרטים ולתאם פגישת ייעוץ.', 'Hello AmroDent, I would like to arrange a consultation.')
  );
  const href = `${SITE_CONFIG.whatsappHref}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t(`פנייה מהירה בוואטסאפ למרפאת AmroDent במספר ${SITE_CONFIG.whatsappDisplay}`, 'Message AmroDent on WhatsApp at +972 52 893 2004')}
      onClick={() =>
        !en && trackNonPiiEvent('whatsapp_click', {
          pagePath: currentSlug,
          placement: 'floating_whatsapp',
        })
      }
      className="wa-floating-btn hidden lg:flex fixed bottom-7 end-7 z-40 group items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 rounded-full"
    >
      <span className="inline-flex items-center px-4 py-2 rounded-full bg-[#12100E]/88 backdrop-blur-xl text-[#F5F0E8] border border-[#D9BD91]/30 text-xs font-medium shadow-xl whitespace-nowrap opacity-0 translate-x-2 pointer-events-none transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0">
        <span>{t('וואטסאפ מהיר · ', 'WhatsApp · ')}</span>
        <span dir="ltr" className="tabular-nums ms-1">
          {t(SITE_CONFIG.whatsappDisplay || '', '+972 52 893 2004')}
        </span>
      </span>

      <span className="wa-floating-pulse relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-[#FFFFFF] ring-2 ring-[#F5F0E8]/35 shadow-[0_14px_30px_-8px_rgba(37,211,102,0.68)] transition-transform duration-300 group-hover:scale-108 group-active:scale-95">
        <MessageCircle className="w-7 h-7 fill-current/15 stroke-[2]" aria-hidden="true" />
      </span>
    </a>
  );
}
