import {useEffect, useState} from 'react';
import {Lock} from 'lucide-react';
import {VideoMediaItem} from '../config/mediaManifest';
import {SITE_CONFIG} from '../config/siteConfig';

interface ClinicVideoPlayerProps {
  video: VideoMediaItem;
  theme?: 'dark' | 'light';
  /** Optional override to hide redundant captions when placed beside editorial copy */
  compactCaption?: boolean;
}

/**
 * Real HTML5 Full-HD responsive video player wired directly to authentic local MP4 assets.
 * Automatically respects true source aspect ratio (16:9 landscape vs 9:16 vertical portrait)
 * so videos and posters are never stretched or cropped awkwardly.
 */
export function ClinicVideoPlayer({
  video,
  theme = 'dark',
  compactCaption = false,
}: ClinicVideoPlayerProps) {
  const consentBlocked = Boolean(video.requiresConsent && !SITE_CONFIG.patientTestimonialsConsentConfirmed);
  const [availability, setAvailability] = useState<'ready' | 'missing'>(
    consentBlocked ? 'missing' : 'ready'
  );

  useEffect(() => {
    if (consentBlocked) {
      setAvailability('missing');
      return;
    }

    let cancelled = false;
    fetch(video.localSrc, {method: 'HEAD'})
      .then((res) => {
        if (cancelled) return;
        const ct = res.headers.get('content-type') || '';
        if (res.ok && (ct.startsWith('video/') || ct === 'application/octet-stream')) {
          setAvailability('ready');
        } else {
          setAvailability('missing');
        }
      })
      .catch(() => {
        if (!cancelled) setAvailability('missing');
      });

    return () => {
      cancelled = true;
    };
  }, [video.localSrc, consentBlocked]);

  const isDark = theme === 'dark';
  const isPortrait = video.orientation === 'portrait';

  if (availability === 'ready' && !consentBlocked) {
    return (
      <figure className={`w-full space-y-4 ${isPortrait ? 'max-w-[380px] mx-auto' : ''}`}>
        <div
          className={`w-full overflow-hidden bg-[#0F0E0D] luxury-shadow ${
            isPortrait
              ? 'border border-[#B87345]/25 rounded-[2px]'
              : ''
          }`}
        >
          <video
            controls
            playsInline
            preload="metadata"
            poster={video.posterSrc}
            aria-label={video.titleHe}
            className={`w-full block bg-[#0F0E0D] ${
              isPortrait ? 'aspect-[9/16] object-cover' : 'aspect-video object-cover'
            }`}
            onError={() => setAvailability('missing')}
          >
            <source src={video.localSrc} type="video/mp4" />
            הדפדפן אינו תומך בניגון וידאו מובנה.
          </video>
        </div>

        <figcaption
          className={`flex ${compactCaption ? 'flex-col gap-1.5' : 'flex-col md:flex-row md:items-baseline justify-between gap-4'} pb-4 border-b ${
            isDark ? 'border-[#F7F4EE]/15 text-[#F7F4EE]' : 'border-[#D8CEBE] text-[#141210]'
          }`}
        >
          <div className="space-y-1">
            <p className={`font-display font-normal ${compactCaption ? 'text-xl' : 'text-2xl'}`}>
              {video.titleHe}
            </p>
            {!compactCaption && (
              <p className={`text-sm leading-relaxed max-w-2xl ${isDark ? 'text-[#E8DFD0]/75' : 'text-[#5F584E]'}`}>
                {video.descriptionHe}
              </p>
            )}
          </div>
          {video.durationSec && (
            <span className={`text-xs tabular-nums shrink-0 ${isDark ? 'text-[#B87345]' : 'text-[#8F532C]'}`}>
              {Math.floor(video.durationSec / 60)}:{String(video.durationSec % 60).padStart(2, '0')} דקות
            </span>
          )}
        </figcaption>
      </figure>
    );
  }

  return (
    <div className={`w-full space-y-6 ${isPortrait ? 'max-w-[380px] mx-auto' : ''}`}>
      <div
        className={`relative w-full overflow-hidden bg-[#0F0E0D] ${
          isPortrait ? 'aspect-[9/16]' : 'aspect-[16/9] md:aspect-[21/9]'
        }`}
      >
        <img
          src={video.posterSrc}
          alt={video.titleHe}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0E0D]/88 via-[#0F0E0D]/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 flex flex-col gap-3 text-[#F7F4EE]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs text-[#E8DFD0]/85 flex items-center gap-2">
              {consentBlocked && <Lock className="w-3.5 h-3.5 text-[#B87345]" aria-hidden="true" />}
              <span>{consentBlocked ? 'פרסום בכפוף לאישור הסכמה חתום' : video.subtitleHe}</span>
            </p>
            <h3 className="font-display text-2xl font-normal leading-tight">
              {video.titleHe}
            </h3>
          </div>
          <p className="text-xs text-[#E8DFD0]/78 leading-relaxed">
            {consentBlocked ? video.consentNoteHe : video.descriptionHe}
          </p>
        </div>
      </div>
    </div>
  );
}
