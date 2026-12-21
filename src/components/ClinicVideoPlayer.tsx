import {ResponsiveImage} from './ResponsiveImage';
import {optimizedImages} from '../config/optimizedImages';

import {useEffect, useRef, useState} from 'react';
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
  video,
  theme = 'dark',
  compactCaption = false,
  autoPlayOnView = false,
}: ClinicVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const manuallyPaused = useRef(false);
  const pausedByObserver = useRef(false);

  const consentBlocked = Boolean(
    video.requiresConsent &&
    !SITE_CONFIG.patientTestimonialsConsentConfirmed
  );

  const [availability, setAvailability] =
    useState<'ready' | 'missing'>(
      consentBlocked ? 'missing' : 'ready'
    );

  useEffect(() => {
    if (consentBlocked) {
      setAvailability('missing');
      return;
    }

    setAvailability('ready');
    manuallyPaused.current = false;

    let cancelled = false;

    fetch(video.localSrc, {method: 'HEAD'})
      .then((res) => {
        if (cancelled) return;

        const ct = res.headers.get('content-type') || '';

        if (
          res.ok &&
          (ct.startsWith('video/') ||
            ct.includes('application/octet-stream'))
        ) {
          setAvailability('ready');
        } else if (res.status === 404 || ct.includes('text/html')) {
          setAvailability('missing');
        }
      })
      .catch(() => {
        // Let the native video player handle playback errors.
      });

    return () => {
      cancelled = true;
    };
  }, [video.localSrc, consentBlocked]);

  useEffect(() => {
    const player = videoRef.current;

    if (
      !autoPlayOnView ||
      !player ||
      consentBlocked ||
      availability !== 'ready'
    ) return;

    player.muted = true;
    player.defaultMuted = true;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          if (!manuallyPaused.current && !document.hidden) {
            player.play().catch(() => {});
          }
        } else if (!player.paused) {
          pausedByObserver.current = true;
          player.pause();
        }
      },
      {threshold: [0, 0.5]}
    );

    observer.observe(player);

    const onVisibilityChange = () => {
      if (document.hidden && !player.paused) {
        pausedByObserver.current = true;
        player.pause();
      }
    };

    document.addEventListener(
      'visibilitychange',
      onVisibilityChange
    );

    return () => {
      observer.disconnect();
      document.removeEventListener(
        'visibilitychange',
        onVisibilityChange
      );
    };
  }, [
    autoPlayOnView,
    availability,
    consentBlocked,
    video.localSrc
  ]);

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
          <video
            key={video.localSrc}
            ref={videoRef}
            controls
            playsInline
            muted={autoPlayOnView}
            loop={autoPlayOnView}
            preload="metadata"
            poster={poster}
            aria-label={video.titleHe}
            className={`w-full block bg-[#0F0E0D] ${
              isPortrait
                ? 'aspect-[9/16] object-contain'
                : 'aspect-video object-contain'
            }`}
            onPlay={() => {
              manuallyPaused.current = false;
              pausedByObserver.current = false;
            }}
            onPause={() => {
              if (pausedByObserver.current) {
                pausedByObserver.current = false;
              } else {
                manuallyPaused.current = true;
              }
            }}
            onError={() => setAvailability('missing')}
          >
            <source
              src={video.localSrc}
              type="video/mp4"
            />
            הדפדפן אינו תומך בניגון וידאו מובנה.
          </video>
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
              {' דקות'}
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
                  ? 'פרסום בכפוף לאישור הסכמה חתום'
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
