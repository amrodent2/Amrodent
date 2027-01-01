import {useSiteLanguage} from '../siteLanguage';
import {englishClip} from '../data/mediaEnglish';
import {ResponsiveImage} from './ResponsiveImage';
import {optimizedImages} from '../config/optimizedImages';

import {useEffect, useState} from 'react';
import {Lock} from 'lucide-react';
import {VideoMediaItem} from '../config/mediaManifest';
import {SITE_CONFIG} from '../config/siteConfig';

interface ClinicVideoPlayerProps {
  video: VideoMediaItem;
  theme?: 'dark' | 'light';
  compactCaption?: boolean;
  autoPlayOnView?: boolean;
}

export function ClinicVideoPlayer({
  video:source,
  theme = 'dark',
  compactCaption = false,
}: ClinicVideoPlayerProps) {
  const {en,t}=useSiteLanguage();
  const video=en?englishClip(source):source;
  const consentBlocked = Boolean(video.requiresConsent && !SITE_CONFIG.patientTestimonialsConsentConfirmed);
  const [availability, setAvailability] = useState<'ready' | 'missing'>('ready');
  const [activated, setActivated] = useState(false);
  useEffect(() => {
    setActivated(false);
    setAvailability('ready');
  }, [video.localSrc, consentBlocked]);
  const isDark = theme === 'dark';
  const isPortrait = video.orientation === 'portrait';
  // Keep the original poster as a fallback if no optimized asset was generated.
  const posterVariants = optimizedImages[video.posterSrc.split('?')[0]]?.variants;
  const posterWidth = isPortrait ? 640 : 1280;
  const poster = posterVariants?.find(v => v.width >= posterWidth)?.url || posterVariants?.[posterVariants.length - 1]?.url || video.posterSrc;

  if (availability === 'ready' && !consentBlocked) {
    return (
      <figure
        className={`w-full space-y-4 ${
          isPortrait ? 'max-w-[380px] mx-auto' : ''
        }`}
      >
        <div
          className="relative w-full overflow-hidden
          bg-[#0F0E0D] rounded-2xl
          border border-[#B87345]/35
          shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)]"
        >
          {activated ? (
            <video key={video.localSrc} controls playsInline autoPlay preload="none"
              poster={poster} aria-label={video.titleHe}
              className={`w-full block bg-[#0F0E0D] ${isPortrait ? 'aspect-[9/16] object-contain' : 'aspect-video object-contain'}`}
              onError={() => setAvailability('missing')}>
              <source src={video.localSrc} type="video/mp4" />
              {t('הדפדפן אינו תומך בניגון וידאו מובנה.','Your browser does not support video playback.')}
            </video>
          ) : (
            <button type="button" onClick={() => setActivated(true)}
              aria-label={`${t('נגן סרטון','Play video')}: ${video.titleHe}`}
              className={`relative block w-full cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:outline-white ${isPortrait ? 'aspect-[9/16]' : 'aspect-video'}`}>
              <ResponsiveImage src={video.posterSrc} alt="" loading="lazy"
                className="absolute inset-0 w-full h-full object-contain" />
              <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                <span className="rounded-full bg-black/80 text-white px-6 py-4 text-2xl">▶</span>
              </span>
            </button>
          )}
        </div>

        <figcaption
          className={`flex ${
            compactCaption
              ? 'flex-col gap-1.5'
              : 'flex-col md:flex-row md:items-baseline justify-between gap-4'
          } pb-4 border-b ${
            isDark
              ? 'border-[#F7F4EE]/15 text-[#F7F4EE]'
              : 'border-[#D8CEBE] text-[#141210]'
          }`}
        >
          <div className="space-y-1">
            <p
              className={`font-display font-normal ${
                compactCaption ? 'text-xl' : 'text-2xl'
              }`}
            >
              {video.titleHe}
            </p>

            {!compactCaption && (
              <p
                className={`text-sm leading-relaxed max-w-2xl ${
                  isDark
                    ? 'text-[#E8DFD0]/75'
                    : 'text-[#5F584E]'
                }`}
              >
                {video.descriptionHe}
              </p>
            )}
          </div>

          {video.durationSec && (
            <span
              className={`text-xs tabular-nums shrink-0 ${
                isDark
                  ? 'text-[#B87345]'
                  : 'text-[#8F532C]'
              }`}
            >
              {Math.floor(video.durationSec / 60)}:
              {String(video.durationSec % 60).padStart(2, '0')}
              {t(' דקות',' min')}
            </span>
          )}
        </figcaption>
      </figure>
    );
  }

  return (
    <div
      className={`w-full space-y-6 ${
        isPortrait ? 'max-w-[380px] mx-auto' : ''
      }`}
    >
      <div
        className={`relative w-full overflow-hidden
        rounded-2xl bg-[#0F0E0D] ${
          isPortrait
            ? 'aspect-[9/16]'
            : 'aspect-video'
        }`}
      >
        <ResponsiveImage
          src={video.posterSrc}
          alt={video.titleHe}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-75"
        />

        <div
          className="absolute inset-0
          bg-gradient-to-t from-[#0F0E0D]/88
          via-[#0F0E0D]/30 to-transparent"
        />

        <div
          className="absolute inset-x-0 bottom-0
          p-6 md:p-10 flex flex-col gap-3
          text-[#F7F4EE]"
        >
          <div className="space-y-2 max-w-2xl">
            <p
              className="text-xs text-[#E8DFD0]/85
              flex items-center gap-2"
            >
              {consentBlocked && (
                <Lock
                  className="w-3.5 h-3.5 text-[#B87345]"
                  aria-hidden="true"
                />
              )}

              <span>
                {consentBlocked
                  ? t('פרסום בכפוף לאישור הסכמה חתום','Written permission required')
                  : video.subtitleHe}
              </span>
            </p>

            <h3 className="font-display text-2xl font-normal">
              {video.titleHe}
            </h3>
          </div>

          <p className="text-xs text-[#E8DFD0]/78 leading-relaxed">
            {consentBlocked
              ? video.consentNoteHe
              : video.descriptionHe}
          </p>
        </div>
      </div>
    </div>
  );
}
