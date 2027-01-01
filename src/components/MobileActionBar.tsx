import {useSiteLanguage} from '../siteLanguage';
import {Phone, Calendar, MessageCircle} from 'lucide-react';
import {SITE_CONFIG} from '../config/siteConfig';
import {trackNonPiiEvent} from '../lib/analytics';

interface MobileActionBarProps {
  currentSlug: string;
  onBookClick: () => void;
}

export function MobileActionBar({currentSlug, onBookClick}: MobileActionBarProps) {
  const {en, t} = useSiteLanguage();
  return (
    <div
      className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-[#13100E]/86 backdrop-blur-2xl border-t border-[#D9BD91]/25 shadow-[0_-14px_38px_-14px_rgba(0,0,0,0.62)] pb-[env(safe-area-inset-bottom)]"
      aria-label={t('פעולות מהירות למרפאה', 'Quick contact')}
    >
      <div className={`grid grid-cols-3 divide-x ${en ? '' : 'divide-x-reverse'} divide-[#F5F0E8]/12 h-[60px]`}>
        <a
          href={SITE_CONFIG.phoneHref}
          onClick={() => !en && trackNonPiiEvent('phone_click', {pagePath: currentSlug, placement: 'mobile_sticky'})}
          className="flex items-center justify-center gap-2 text-xs font-medium text-[#F5F0E8] active:bg-[#FFFFFF]/10 transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-[#E5B08B]" aria-hidden="true" />
          <span>{t('חיוג', 'Call')}</span>
        </a>
        {SITE_CONFIG.whatsappHref && (
          <a
            href={SITE_CONFIG.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => !en && trackNonPiiEvent('whatsapp_click', {pagePath: currentSlug, placement: 'mobile_sticky'})}
            className="flex items-center justify-center gap-2 text-xs font-medium text-[#F5F0E8] active:bg-[#FFFFFF]/10 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#5CE08C]" aria-hidden="true" />
            <span>{t('וואטסאפ', 'WhatsApp')}</span>
          </a>
        )}
        {en && currentSlug === '/emergency-dentist-jerusalem' ? (
          <a href="tel:101" className="flex items-center justify-center gap-2 text-xs font-medium bg-gradient-to-l from-[#B4653B] to-[#8C4525] text-white">
            Ambulance 101
          </a>
        ) : <button
          type="button"
          onClick={onBookClick}
          className="flex items-center justify-center gap-2 text-xs font-medium bg-gradient-to-l from-[#B4653B] to-[#8C4525] text-[#FFFFFF] border-s border-[#F6D9BE]/25 active:opacity-90 transition-opacity cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t('ייעוץ', 'Consultation')}</span>
        </button>}
      </div>
    </div>
  );
}
