import {useSiteLanguage} from '../siteLanguage';
import {ResponsiveImage} from './ResponsiveImage';
import {OFFICIAL_LOGO} from '../config/mediaManifest';

interface OfficialLogoProps {
  tone?: 'dark' | 'light';
  variant?: 'inline' | 'stacked';
  className?: string;
}

/**
 * Renders the 100% authentic original AmroDent logo extracted directly from the
 * clinic's official brand PDF (AmroDent_27c6fd2a.pdf) with transparent background.
 * Never recreates or substitutes the logo, and never uses German Smile.
 */
export function OfficialLogo({
  tone = 'dark',
  variant = 'inline',
  className = '',
}: OfficialLogoProps) {
  const {t} = useSiteLanguage();
  const isLight = tone === 'light';
  const fullSrc = isLight ? OFFICIAL_LOGO.fullLightPngSrc : OFFICIAL_LOGO.fullPngSrc;
  const markSrc = isLight ? OFFICIAL_LOGO.markLightPngSrc : OFFICIAL_LOGO.markPngSrc;
  const primaryText = isLight ? 'text-[#F5F0E8]' : 'text-[#161412]';
  const copperText = isLight ? 'text-[#D48D60]' : 'text-[#A6532F]';
  const mutedText = isLight ? 'text-[#F0E9DF]/80' : 'text-[#4D453E]';

  if (variant === 'stacked') {
    return (
      <ResponsiveImage
        src={fullSrc}
        sizes="224px"
        loading="lazy"
        alt={t(OFFICIAL_LOGO.altHe, 'AmroDent Dental Clinic, Jerusalem')}
        className={`w-52 md:w-56 max-w-full h-auto object-contain select-none ${className}`}
      />
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 md:gap-3 shrink-0 select-none ${className}`}
      aria-label={t(OFFICIAL_LOGO.altHe, 'AmroDent Dental Clinic, Jerusalem')}
    >
      <ResponsiveImage
        src={markSrc}
        sizes="44px"
        fetchPriority="low"
        alt={t('סמל מרפאת השיניים AmroDent', 'AmroDent Dental Clinic logo')}
        aria-hidden="true"
        className="w-10 h-10 md:w-11 md:h-11 object-contain shrink-0"
      />
      <div className="flex flex-col leading-none">
        <span
          dir="ltr"
          style={{fontFamily: "'Cinzel Variable', 'Cinzel', Georgia, serif"}}
          className="tracking-[0.12em] uppercase whitespace-nowrap"
        >
          <span className={`${primaryText} text-[1.22rem] md:text-[1.35rem]`}>A</span>
          <span className={`${primaryText} text-[0.95rem] md:text-[1.04rem]`}>MRO</span>
          <span className={`${copperText} text-[1.22rem] md:text-[1.35rem]`}>D</span>
          <span className={`${copperText} text-[0.95rem] md:text-[1.04rem]`}>ENT</span>
        </span>
        <span className={`text-[9px] md:text-[10px] tracking-wide mt-1 whitespace-nowrap ${mutedText}`}>
          {t('ד״ר עמרו · המושבה הגרמנית', 'Dr. Amro · German Colony')}
        </span>
      </div>
    </div>
  );
}
