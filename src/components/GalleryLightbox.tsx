import {useSiteLanguage} from '../siteLanguage';
import {englishGallery} from '../data/mediaEnglish';
import {useEffect, useRef, useState} from 'react';
import {X, ChevronRight, ChevronLeft, Maximize2} from 'lucide-react';
import {CLINIC_GALLERY, GalleryMediaItem} from '../config/mediaManifest';
import {ClinicMediaImage} from './ClinicMediaImage';

interface GalleryLightboxProps {
  items?: GalleryMediaItem[];
  compact?: boolean;
  limit?: number;
  mode?: 'grid' | 'carousel';
}

export function GalleryLightbox({
  items = CLINIC_GALLERY,
  compact = false,
  limit,
  mode = 'grid',
}: GalleryLightboxProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({isDown: false, startX: 0, scrollLeft: 0, moved: false});

  const {en,t}=useSiteLanguage();
  const photos=limit?items.slice(0,limit):items;
  const visibleItems=en?photos.map(englishGallery):photos;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === (en ? 'ArrowRight' : 'ArrowLeft'))
        setSelectedIndex((i) => (i === null ? null : (i + 1) % visibleItems.length));
      if (e.key === (en ? 'ArrowLeft' : 'ArrowRight'))
        setSelectedIndex((i) =>
          i === null ? null : (i - 1 + visibleItems.length) % visibleItems.length
        );
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, visibleItems.length]);

  function scrollToSlide(index: number) {
    const clamped = Math.max(0, Math.min(index, visibleItems.length - 1));
    const track = trackRef.current;
    if (!track) return;
    const child = track.children[clamped] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'nearest'});
      setActiveSlide(clamped);
    }
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const center = trackRect.left + trackRect.width / 2;
    let closest = 0;
    let minDist = Infinity;
    Array.from(track.children).forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - center);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setActiveSlide(closest);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const track = trackRef.current;
    if (!track) return;
    dragState.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: track.scrollLeft,
      moved: false,
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragState.current.isDown || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) dragState.current.moved = true;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  }

  function onPointerUp() {
    dragState.current.isDown = false;
  }

  function openItem(idx: number) {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    setSelectedIndex(idx);
  }

  const activeItem = selectedIndex !== null ? visibleItems[selectedIndex] : null;

  return (
    <>
      {mode === 'carousel' ? (
        <div className="space-y-6 relative">
          <div className="relative">
            <div
              ref={trackRef}
              onScroll={handleScroll}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
              className="no-scrollbar flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 -mx-5 px-5 sm:mx-0 sm:px-1 cursor-grab active:cursor-grabbing select-none"
              aria-label={t("קרוסלת תמונות המרפאה","Clinic photo gallery")}
            >
              {visibleItems.map((item, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <figure
                    key={item.id}
                    className={`snap-center shrink-0 w-[82vw] sm:w-[58vw] md:w-[44%] lg:w-[34%] flex flex-col glass-light rounded-3xl overflow-hidden transition-all duration-500 ease-out ${
                      isActive ? 'opacity-100 scale-100' : 'opacity-82 scale-[0.96]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openItem(idx)}
                      className="w-full aspect-[4/3] overflow-hidden bg-[#EAE2D3] relative block cursor-pointer group"
                    >
                      <ClinicMediaImage
                        authenticSrc={item.localAuthenticSrc}
                        fallbackSrc={item.previewFallbackSrc}
                        alt={item.altHe}
                        className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                          item.category === 'doctor' ? 'object-top' : 'object-center'
                        }`}
                      />
                      <span className="absolute top-3 right-3 text-[11px] tabular-nums text-[#F5F0E8] bg-[#161412]/65 backdrop-blur-md px-2.5 py-0.5 rounded-full">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-[11px] text-[#F5F0E8] bg-[#161412]/65 backdrop-blur-md px-2.5 py-1 rounded-full">
                        <Maximize2 className="w-3 h-3 text-[#E5B08B]" aria-hidden="true" />
                        <span>{t("הגדלה","Enlarge")}</span>
                      </span>
                    </button>
                    <figcaption className="p-4 sm:p-5 space-y-1">
                      <p className="font-display text-lg sm:text-xl text-[#141210] font-normal leading-snug">
                        {item.titleHe}
                      </p>
                      <p className="text-xs text-[#5A4F46] leading-relaxed">{item.captionHe}</p>
                    </figcaption>
                  </figure>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                scrollToSlide((activeSlide - 1 + visibleItems.length) % visibleItems.length)
              }
              aria-label={t("תמונה קודמת","Previous photo")}
              className="hidden md:inline-flex absolute -start-4 top-[36%] z-10 w-11 h-11 rounded-full glass-light items-center justify-center text-[#161412] hover:border-[#A6532F] hover:text-[#A6532F] transition-all cursor-pointer shadow-lg"
            >
              <ChevronRight className="ltr:rotate-180 w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide((activeSlide + 1) % visibleItems.length)}
              aria-label={t("תמונה הבאה","Next photo")}
              className="hidden md:inline-flex absolute -end-4 top-[36%] z-10 w-11 h-11 rounded-full glass-light items-center justify-center text-[#161412] hover:border-[#A6532F] hover:text-[#A6532F] transition-all cursor-pointer shadow-lg"
            >
              <ChevronLeft className="ltr:rotate-180 w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-0.5 flex-wrap justify-center" role="tablist" aria-label={t("בחירת תמונת מרפאה","Select a clinic photo")}>
              {visibleItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeSlide}
                  aria-label={`${t('תמונה','Image')} ${idx + 1}: ${item.titleHe}`}
                  onClick={() => scrollToSlide(idx)}
                  className="grid place-items-center min-w-7 min-h-9 cursor-pointer rounded-full"
                  >
                    <span aria-hidden="true" className={`block h-2 rounded-full transition-all duration-300 ${
                      idx === activeSlide
                        ? 'w-7 bg-[#A6532F]'
                        : 'w-2 bg-[#161412]/20 hover:bg-[#A6532F]/50'
                    }`} />
                  </button>
              ))}
            </div>
            <p className="text-[11px] text-[#7F3E22] inline-flex items-center gap-1.5">
              <ChevronRight className="ltr:rotate-180 w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("החליקו לסיור בחללי המרפאה","Swipe to look around the clinic")}</span>
              <ChevronLeft className="ltr:rotate-180 w-3.5 h-3.5" aria-hidden="true" />
            </p>
          </div>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${
            compact ? 'gap-5' : 'gap-x-8 gap-y-10'
          }`}
        >
          {visibleItems.map((item, idx) => (
            <figure key={item.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="w-full aspect-[4/3] overflow-hidden bg-[#EAE2D3] relative block cursor-pointer rounded-2xl"
                aria-label={`${t('הגדלת תמונה','Enlarge image')}: ${item.titleHe}`}
              >
                <ClinicMediaImage
                  authenticSrc={item.localAuthenticSrc}
                  fallbackSrc={item.previewFallbackSrc}
                  alt={item.altHe}
                  className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                    item.category === 'doctor' ? 'object-top' : 'object-center'
                  }`}
                />
                <span className="absolute inset-0 bg-[#0F0E0D]/0 group-hover:bg-[#0F0E0D]/14 transition-colors duration-300" />
              </button>
              <figcaption className="pt-3.5 pb-3 border-b border-[#D8CEBE] flex items-baseline justify-between gap-4">
                <span className="font-display text-lg md:text-xl text-[#141210] font-normal leading-snug">
                  {item.titleHe}
                </span>
                <span className="text-[11px] text-[#8F532C] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {activeItem && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.titleHe}
          className="fixed inset-0 z-50 bg-[#0F0E0D]/95 backdrop-blur-xl flex items-center justify-center p-5 md:p-12"
          onClick={() => setSelectedIndex(null)}
        >
          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-[#F7F4EE] mb-5">
              <div>
                <p className="font-display text-2xl font-normal">{activeItem.titleHe}</p>
                <p className="text-sm text-[#E8DFD0]/75 mt-1">{activeItem.captionHe}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label={t("סגירת תצוגה מוגדלת","Close enlarged view")}
                className="w-11 h-11 rounded-full glass-dark inline-flex items-center justify-center text-[#F7F4EE] hover:text-[#B87345] cursor-pointer shrink-0"
              >
                <X className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>

            <ClinicMediaImage
              authenticSrc={activeItem.localAuthenticSrc}
              fallbackSrc={activeItem.previewFallbackSrc}
              alt={activeItem.altHe}
              priority
              className="w-full max-h-[72vh] object-contain mx-auto block rounded-xl"
            />

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#F7F4EE]/12 text-[#F7F4EE] text-xs">
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex((selectedIndex - 1 + visibleItems.length) % visibleItems.length)
                }
                className="inline-flex items-center gap-2 hover:text-[#E5B08B] transition-colors cursor-pointer"
              >
                <ChevronRight className="ltr:rotate-180 w-4 h-4" aria-hidden="true" />
                <span>{t("קודמת","Previous")}</span>
              </button>
              <span className="tabular-nums text-[#E8DFD0]/65">
                {selectedIndex + 1} / {visibleItems.length}
              </span>
              <button
                type="button"
                onClick={() => setSelectedIndex((selectedIndex + 1) % visibleItems.length)}
                className="inline-flex items-center gap-2 hover:text-[#E5B08B] transition-colors cursor-pointer"
              >
                <span>{t("הבאה","Next")}</span>
                <ChevronLeft className="ltr:rotate-180 w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
