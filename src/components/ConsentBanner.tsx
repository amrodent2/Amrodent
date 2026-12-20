import {useState} from 'react';
import {SITE_CONFIG} from '../config/siteConfig';
import {getConsentState, setConsentState, trackingEnabledForOrigin} from '../lib/analytics';

interface ConsentBannerProps {
  onNavigate: (slug: string) => void;
}

export function ConsentBanner({onNavigate}: ConsentBannerProps) {
  const hasAnyTracking = trackingEnabledForOrigin() && Boolean(
    SITE_CONFIG.tracking.ga4Id ||
      SITE_CONFIG.tracking.gtmId ||
      SITE_CONFIG.tracking.googleAdsId ||
      SITE_CONFIG.tracking.metaPixelId
  );

  const [visible, setVisible] = useState(() => hasAnyTracking && getConsentState() === 'unset');

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="העדפות פרטיות ועוגיות"
      className="fixed bottom-16 lg:bottom-6 right-4 left-4 lg:left-auto lg:max-w-md z-40 bg-[#101010] text-[#F7F4EE] border border-[#F7F4EE]/20 p-5"
    >
      <p className="text-xs leading-relaxed text-[#E8DFD0]/90">
        אתר זה עשוי להשתמש בכלי מדידה אנונימיים (ללא מידע רפואי או פרטים מזהים) בהתאם ל
        <a
          href="/privacy"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/privacy');
          }}
          className="underline underline-offset-4 text-[#F7F4EE] mx-1"
        >
          מדיניות הפרטיות
        </a>
        . באפשרותכם לאשר או לדחות.
      </p>
      <div className="flex items-center gap-3 mt-4">
        <button
          type="button"
          onClick={() => {
            setConsentState('granted');
            setVisible(false);
          }}
          className="px-4 py-2 text-xs font-medium bg-[#B87345] text-[#FFFFFF] hover:bg-[#9E5F36] cursor-pointer"
        >
          אישור מדידה
        </button>
        <button
          type="button"
          onClick={() => {
            setConsentState('denied');
            setVisible(false);
          }}
          className="px-4 py-2 text-xs font-medium border border-[#F7F4EE]/30 text-[#F7F4EE] hover:bg-[#191919] cursor-pointer"
        >
          דחייה
        </button>
      </div>
    </div>
  );
}
