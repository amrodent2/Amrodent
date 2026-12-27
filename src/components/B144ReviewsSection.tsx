import {ExternalLink, MessageCircle} from 'lucide-react';
import {SITE_CONFIG} from '../config/siteConfig';

export function B144ReviewsSection() {
  return (
    <section
      aria-labelledby="b144-reviews-heading"
      className="surface-obsidian-luxury text-[#F5F0E8] py-16 md:py-24"
      dir="rtl"
    >
      <div className="max-w-[1100px] mx-auto px-5 sm:px-6 md:px-12">
        <div className="rounded-3xl border border-[#D48D60]/35 bg-[#161412]/75 p-7 sm:p-10 md:p-12 text-center space-y-5">
          <p className="text-xs text-[#E5B08B] tracking-wide">חוות דעת מטופלים</p>
          <h2 id="b144-reviews-heading" className="font-display text-3xl md:text-5xl font-normal">
            ההמלצות על AmroDent ב־B144
          </h2>
          <p className="max-w-2xl mx-auto text-sm md:text-base leading-relaxed text-[#F0E9DF]/80">
            לעיון בהמלצות העדכניות ובפרטים כפי שפורסמו במקור, בקרו בעמוד הרשמי של AmroDent ב־B144.
            אין באתר זה העתק של ביקורות, דירוגים או פרטי ממליצים.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <a
              href={SITE_CONFIG.b144ReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="לכל ההמלצות על AmroDent באתר B144, נפתח בחלון חדש"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A6532F] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#7F3E22] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F6D9BE]"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              לכל ההמלצות ב־B144
            </a>
            <a
              href={SITE_CONFIG.b144ReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="לכתיבת המלצה ב־B144, נפתח בחלון חדש"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D48D60]/60 px-6 py-3.5 text-sm font-semibold text-[#F5F0E8] transition-colors hover:bg-[#FFFFFF]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F6D9BE]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              כתבו עלינו המלצה
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
