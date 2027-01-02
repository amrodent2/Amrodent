import {useRef, useState} from 'react';
import {Play, X} from 'lucide-react';
import {useSiteLanguage} from '../siteLanguage';
import {videoFiles, videoGuides} from '../data/videoGuides';

export function VideoGuide({slug}: {slug: string}) {
  const {en, t} = useSiteLanguage();
  const modal = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const film = videoGuides[slug];
  if (!film) return null;
  const files = videoFiles(film);
  const title = film.title[en ? 1 : 0];
  const label = film.kind === 'event' ? t('מהמרפאה בירושלים', 'Inside the clinic')
    : film.kind === 'dialogue' ? t('שיחה לדוגמה', 'Sample conversation')
    : t('הסבר קצר', 'Video guide');
  const duration = '0:' + String(film.seconds).padStart(2, '0');
  const action = t('צפו בסרטון', 'Watch video');

  function play() {
    const v = player.current!;
    setFailed(false);
    document.querySelectorAll('video').forEach(other => {
      if (other !== v && !other.paused) other.pause();
    });
    if (!modal.current!.open) modal.current!.showModal();
    // Preserve the original tap for Safari. Only the still image is requested before it.
    v.src = files.src;
    const tracks = v.querySelectorAll('track');
    tracks.forEach(track => {
      const lang = track.srclang === 'en' ? 'en' : 'he';
      track.src = files[lang];
      track.track.mode = en && lang === 'en' ? 'showing' : 'disabled';
    });
    v.play().catch(() => { /* Native controls remain available if play was blocked. */ });
  }

  function release() {
    const v = player.current;
    if (!v) return;
    v.pause();
    v.removeAttribute('src');
    v.load();
    setFailed(false);
  }

  return (
    <div className="guide-film" data-video-guide={film.id}>
      <button className="guide-film-card" type="button" onClick={play} aria-haspopup="dialog">
        <span className="guide-film-still">
          <img src={files.poster} alt="" width="560" height="560" loading="lazy" decoding="async" fetchPriority="low" />
        </span>
        <span className="guide-film-copy">
          <span className="guide-film-label">{label}</span>
          <span className="guide-film-title font-display">{title}</span>
          <span className="guide-film-summary">{film.summary[en ? 1 : 0]}</span>
          <span className="guide-film-action">
            <span><Play size={15} aria-hidden="true" fill="currentColor" /></span>
            {action} <bdi dir="ltr">{duration}</bdi>
          </span>
          {en && <span className="guide-film-language">{film.kind === 'event' ? 'Music · English subtitles' : 'Hebrew audio · English subtitles'}</span>}
        </span>
      </button>
      <dialog className="guide-film-modal" ref={modal} aria-label={title} onClose={release}
        onClick={e => { if (e.target === modal.current) modal.current?.close(); }}>
        <div className="guide-film-bar">
          <span>{title}</span>
          <button type="button" aria-label={t('סגירת הסרטון','Close video')} onClick={() => modal.current?.close()}>
            <X aria-hidden="true" size={21}/>
          </button>
        </div>
        <video ref={player} controls playsInline preload="none" dir="ltr" aria-label={title}
          onError={e => { if (e.currentTarget.hasAttribute('src')) setFailed(true); }}>
          <track kind="captions" srcLang="he" label="עברית" />
          <track kind="subtitles" srcLang="en" label="English" />
        </video>
        {failed && <div className="guide-film-error" role="alert">
          {t('הסרטון לא נטען.', 'The video couldn’t load.')}
          <button type="button" onClick={play}>{t('נסו שוב', 'Try again')}</button>
        </div>}
      </dialog>
    </div>
  );
}
