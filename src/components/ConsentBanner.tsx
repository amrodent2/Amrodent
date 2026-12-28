import {useEffect, useState} from 'react';
import {homepageAttempt, measureHomepage, readMetaPreference, saveMetaPreference, type Preference} from '../lib/metaPageView';

export function ConsentBanner({settings = false}: {settings?: boolean}) {
  // The static site never embeds a tracker or assumes consent.
  const [choice, setChoice] = useState<Preference | null>(null);
  useEffect(() => {
    function sync() {
      const current = readMetaPreference();
      setChoice(current);
      if (!settings && current === 'granted') measureHomepage();
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, [settings]);

  function choose(value: 'granted' | 'denied') {
    const saved = saveMetaPreference(value);
    setChoice(saved);
    if (!settings && saved === 'granted') measureHomepage();
  }

  if (!choice || (!settings && choice !== 'unset')) return null;
  const attempt = settings && choice === 'granted' ? homepageAttempt() : null;
  const button = 'rounded-full border border-[#DBC3A9] min-h-11 px-5 py-2 text-sm font-medium hover:bg-white/10 focus-visible:outline focus-visible:outline-2 cursor-pointer';
  return (
    <section aria-label="העדפות מדידה" className="bg-[#211914] text-[#F7F4EE] px-5 py-5">
      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-8">
        <div className="flex-1">
          <h2 className="text-base font-medium mb-1">מדידת ביקורים בדף הבית</h2>
          <p className="text-sm leading-relaxed text-[#F2E6D7]">
            רק באישורכם נדווח ל־Meta על ביקור בדף הבית לצורך מדידה בשני חשבונות פרסום המשמשים את המרפאה. Meta תקבל את כתובת האתר, כתובת ה־IP ופרטי הדפדפן. הדיווח נשלח ללא עוגיות וללא פרטי טפסים, תורים או טיפולים. אפשר לסרב ולהמשיך להזמין תור כרגיל.{' '}
            {!settings && <a href="/privacy#meta-privacy" className="underline underline-offset-4">מדיניות פרטיות ושינוי הבחירה</a>}
          </p>
          {settings && <p role="status" className="text-sm mt-2">
            {choice === 'unavailable' ? 'המדידה חסומה בדפדפן זה.' :
              choice === 'granted' ? 'המדידה מאושרת בלשונית זו. אפשר לבטל בכל עת.' :
                choice === 'denied' ? 'המדידה כבויה בלשונית זו.' : 'טרם נבחרה העדפה. המדידה כבויה.'}
          </p>}
          {attempt && <p className="text-sm mt-2">
            {attempt === 'failed' ? 'לפחות אחת מבקשות המדידה נכשלה בדפדפן. אפשר להמשיך להשתמש באתר כרגיל.' :
              attempt === 'pending' ? 'הדפדפן שולח את בקשות המדידה.' :
                'הדפדפן שלח את שתי בקשות המדידה לדף הבית. רק Meta יכולה לאשר שהביקור נרשם.'}
          </p>}
        </div>
        {choice !== 'unavailable' && (
          <div className="flex flex-wrap gap-3">
            <button type="button" className={button} onClick={() => choose('denied')}>
              {choice === 'granted' ? 'ביטול האישור' : 'ללא מדידה'}
            </button>
            <button type="button" className={button} onClick={() => choose('granted')}>אישור מדידה</button>
          </div>
        )}
      </div>
    </section>
  );
}
