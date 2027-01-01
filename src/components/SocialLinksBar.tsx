import {useSiteLanguage} from '../siteLanguage';
import {ExternalLink, Facebook, Instagram, MapPin, Navigation} from 'lucide-react';
import {SITE_CONFIG, SocialProfile} from '../config/siteConfig';
import {trackNonPiiEvent} from '../lib/analytics';

interface SocialLinksBarProps {
  currentSlug: string;
  placement: string;
  theme?: 'dark' | 'light';
  /** Include navigation/directory profiles alongside social media */
  includeDirectories?: boolean;
  /** Render compact rounded icon buttons with labels */
  variant?: 'pills' | 'inline';
}

function TikTokIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.2 8.2 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.24Z" />
    </svg>
  );
}

function getProfileIcon(key: SocialProfile['key']) {
  switch (key) {
    case 'facebook':
      return <Facebook className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'instagram':
      return <Instagram className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'tiktok':
      return <TikTokIcon className="w-3.5 h-3.5 shrink-0" />;
    case 'googleBusiness':
      return <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'waze':
      return <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
}

export function SocialLinksBar({
  currentSlug,
  placement,
  theme = 'dark',
  includeDirectories = false,
  variant = 'pills',
}: SocialLinksBarProps) {
  const {en, t} = useSiteLanguage();
  const isDark = theme === 'dark';
  const allowedKeys: Set<SocialProfile['key']> = includeDirectories
    ? new Set(['googleBusiness', 'waze', 'b144', 'facebook', 'instagram', 'tiktok'])
    : new Set(['googleBusiness', 'facebook', 'instagram', 'tiktok']);

  const links = SITE_CONFIG.profiles.filter(
    (p) => p.verified && p.url && allowedKeys.has(p.key)
  );

  if (links.length === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center ${variant === 'pills' ? 'gap-2.5' : 'gap-x-5 gap-y-2.5'}`}
      aria-label={t('רשתות חברתיות ודפי העסק של AmroDent', 'AmroDent profiles and directions')}
    >
      {links.map((profile) => {
        const pillClasses = isDark
          ? 'inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#F5F0E8]/16 bg-[#FFFFFF]/[0.06] backdrop-blur-md text-[#F5F0E8]/95 hover:border-[#E5B08B]/65 hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/[0.12] text-xs font-medium transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
          : 'inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#D9BD91]/70 bg-[#FFFFFF]/72 backdrop-blur-md text-[#161412] hover:border-[#A6532F] hover:text-[#7F3E22] text-xs font-medium transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]';
        const inlineClasses = isDark
          ? 'inline-flex items-center gap-1.5 text-xs text-[#F5F0E8]/90 hover:text-[#E5B08B] border-b border-[#F5F0E8]/35 hover:border-[#D48D60] pb-1 transition-colors'
          : 'inline-flex items-center gap-1.5 text-xs text-[#161412] hover:text-[#7F3E22] border-b border-[#161412]/30 hover:border-[#A6532F] pb-1 transition-colors';

        return (
          <a
            key={profile.key}
            href={profile.url!}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (en) return;
              if (profile.key === 'waze') {
                trackNonPiiEvent('waze_click', {pagePath: currentSlug, placement});
              } else if (profile.key === 'googleBusiness') {
                trackNonPiiEvent('maps_click', {pagePath: currentSlug, placement});
              }
            }}
            className={variant === 'pills' ? pillClasses : inlineClasses}
          >
            <span className={isDark ? 'text-[#E5B08B]' : 'text-[#A6532F]'}>
              {getProfileIcon(profile.key)}
            </span>
            <span>{en && profile.key === 'b144' ? 'Bezeq B144' : profile.label}</span>
          </a>
        );
      })}
    </div>
  );
}
