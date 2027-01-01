import {useSiteLanguage} from '../siteLanguage';
import {englishCases} from '../data/mediaEnglish';
import {ResponsiveImage} from './ResponsiveImage';
import {useEffect, useRef, useState} from 'react';
import {X, ChevronRight, ChevronLeft, Maximize2} from 'lucide-react';
import {BEFORE_AFTER_CASES} from '../config/mediaManifest';

export function BeforeAfterShowcase() {
  const {en,t}=useSiteLanguage();
  const cases=en?englishCases:BEFORE_AFTER_CASES;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({isDown: false, startX: 0, scrollLeft: 0, moved: false});

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === (en ? 'ArrowRight' : 'ArrowLeft')) {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % cases.length
        );
      }
      if (e.key === (en ? 'ArrowLeft' : 'ArrowRight')) {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + cases.length) % cases.length
        );
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex]);

  function scrollToSlide(index: number) {
    const clamped = Math.max(0, Math.min(index, cases.length - 1));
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

  function handleCardClick(idx: number) {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    setSelectedIndex(idx);
  }

  return (
    <div className="space-y-6 md:space-y-8 relative">
      {/* Swipe Track */}
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="no-scrollbar flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 -mx-5 px-5 sm:mx-0 sm:px-1 cursor-grab active:cursor-grabbing select-none"
          aria-label={t("קרוסלת תוצאות לפני ואחרי","Before and after gallery")}
        >
          {cases.map((item, idx) => {
            const isActive = idx === activeSlide;
            return (
              <div
                key={item.id}
                className={`snap-center shrink-0 w-[86vw] sm:w-[70vw] md:w-[58%] lg:w-[46%] transition-all duration-500 ease-out ${
                  isActive ? 'opacity-100 scale-100' : 'opacity-78 scale-[0.96]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleCardClick(idx)}
                  className="group w-full h-full text-right glass-dark rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:border-[#D48D60]/65 cursor-pointer"
                >
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#0E0C0B]">
                    <ResponsiveImage
                      src={item.src}
                      sizes="(max-width: 767px) 86vw, 46vw"
                      alt={item.altHe}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 right-3 text-[11px] tabular-nums text-[#F5F0E8] bg-[#120F0D]/72 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-[#E5B08B]/25">
                      {String(idx + 1).padStart(2, '0')} / {String(cases.length).padStart(2, '0')}
                    </span>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-[11px] text-[#F5F0E8] bg-[#120F0D]/72 backdrop-blur-md px-3 py-1 rounded-full border border-[#F5F0E8]/20">
                      <Maximize2 className="w-3 h-3 text-[#E5B08B]" aria-hidden="true" />
                      <span>{t("להגדלה","Enlarge")}</span>
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display text-xl sm:text-2xl font-normal text-[#FFFFFF] leading-snug">
                        {item.titleHe}
                      </span>
                      <span className="text-[10px] text-[#E5B08B] glass-copper px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 mt-0.5">
                        {item.categoryHe}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#F0E9DF]/76">
                      {item.summaryHe}
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Desktop Floating Glass Arrows */}
        <button
          type="button"
          onClick={() => scrollToSlide((activeSlide - 1 + cases.length) % cases.length)}
          aria-label={t("תוצאה קודמת","Previous result")}
          className="hidden md:inline-flex absolute -start-4 top-[38%] z-10 w-12 h-12 rounded-full glass-dark items-center justify-center text-[#F5F0E8] hover:border-[#E5B08B]/80 hover:text-[#E5B08B] transition-all cursor-pointer shadow-xl"
        >
          <ChevronRight className="ltr:rotate-180 w-5 h-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => scrollToSlide((activeSlide + 1) % cases.length)}
          aria-label={t("תוצאה הבאה","Next result")}
          className="hidden md:inline-flex absolute -end-4 top-[38%] z-10 w-12 h-12 rounded-full glass-dark items-center justify-center text-[#F5F0E8] hover:border-[#E5B08B]/80 hover:text-[#E5B08B] transition-all cursor-pointer shadow-xl"
        >
          <ChevronLeft className="ltr:rotate-180 w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Animated Dots + Swipe Hint */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-0.5 flex-wrap justify-center" role="tablist" aria-label={t("בחירת מקרה לפני ואחרי","Select a treatment example")}>
          {cases.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeSlide}
              aria-label={`${t('מקרה','Case')} ${idx + 1}: ${item.titleHe}`}
              onClick={() => scrollToSlide(idx)}
              className="grid place-items-center min-w-7 min-h-9 cursor-pointer rounded-full"
              >
                <span aria-hidden="true" className={`block h-2 rounded-full transition-all duration-300 ${
                  idx === activeSlide
                    ? 'w-8 bg-gradient-to-l from-[#F6D9BE] to-[#C8764B]'
                    : 'w-2 bg-[#F5F0E8]/28 hover:bg-[#F5F0E8]/55'
                }`} />
              </button>
          ))}
        </div>

        <p className="text-[11px] text-[#E5B08B]/85 inline-flex items-center gap-1.5">
          <ChevronRight className="ltr:rotate-180 w-3.5 h-3.5" aria-hidden="true" />
          <span>{t("החליקו ימינה ושמאלה לצפייה בכל המקרים","Swipe to explore the cases")}</span>
          <ChevronLeft className="ltr:rotate-180 w-3.5 h-3.5" aria-hidden="true" />
        </p>
      </div>

      <p className="text-[11px] text-[#F0E9DF]/65 text-center">
        {t('* התוצאות משתנות ממטופל למטופל ותלויות במצב הרפואי והקליני האישי.', '* Results vary according to each patient’s health and clinical circumstances.')} {t('כל טיפול נקבע לאחר אבחון ובדיקה במרפאה.', 'Treatment is planned after an examination at the clinic.')}
      </p>

      {/* Fullscreen Lightbox */}
      {selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("צפייה בתוצאת לפני ואחרי","View before and after")}
          className="fixed inset-0 z-50 bg-[#0B0A09]/92 backdrop-blur-xl flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label={t("סגירת תצוגה","Close")}
            className="absolute top-4 left-4 sm:top-6 sm:left-6 w-11 h-11 rounded-full glass-dark inline-flex items-center justify-center text-[#F5F0E8] hover:text-[#E5B08B] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div
            className="relative w-full max-w-5xl flex items-center justify-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setSelectedIndex(
                  (selectedIndex - 1 + cases.length) % cases.length
                )
              }
              aria-label={t("מקרה קודם","Previous case")}
              className="hidden sm:inline-flex shrink-0 w-11 h-11 rounded-full glass-dark items-center justify-center text-[#F5F0E8] hover:text-[#E5B08B] cursor-pointer"
            >
              <ChevronRight className="ltr:rotate-180 w-5 h-5" aria-hidden="true" />
            </button>

            <div className="w-full space-y-4">
              <div className="rounded-2xl overflow-hidden border border-[#E5B08B]/25 shadow-2xl bg-[#0E0C0B]">
                <ResponsiveImage
                  src={cases[selectedIndex].src}
                  alt={cases[selectedIndex].altHe}
                  className="w-full max-h-[76svh] object-contain mx-auto block"
                />
              </div>
              <div className="text-center space-y-1">
                <p className="font-display text-xl sm:text-2xl text-[#FFFFFF]">
                  {cases[selectedIndex].titleHe}
                </p>
                <p className="text-xs text-[#E5B08B]">
                  {cases[selectedIndex].categoryHe} · {selectedIndex + 1} {t('מתוך','of')}{' '}
                  {cases.length}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedIndex((selectedIndex + 1) % cases.length)}
              aria-label={t("מקרה הבא","Next case")}
              className="hidden sm:inline-flex shrink-0 w-11 h-11 rounded-full glass-dark items-center justify-center text-[#F5F0E8] hover:text-[#E5B08B] cursor-pointer"
            >
              <ChevronLeft className="ltr:rotate-180 w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="flex sm:hidden items-center gap-4 mt-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setSelectedIndex(
                  (selectedIndex - 1 + cases.length) % cases.length
                )
              }
              className="px-4 py-2 rounded-full glass-dark text-xs text-[#F5F0E8]"
            >
              {t("הקודם","Previous")}
            </button>
            <button
              type="button"
              onClick={() => setSelectedIndex((selectedIndex + 1) % cases.length)}
              className="px-4 py-2 rounded-full glass-dark text-xs text-[#F5F0E8]"
            >
              {t("הבא","Next")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
