import {useSiteLanguage} from '../siteLanguage';
import {useEffect, useState} from 'react';
import {homepageAttempt, measureHomepage, readMetaPreference, saveMetaPreference, type Preference} from '../lib/metaPageView';

export function ConsentBanner({settings = false}: {settings?: boolean}) {
  const {en, t, href} = useSiteLanguage();
  // The static site never embeds a tracker or assumes consent.
  const [choice, setChoice] = useState<Preference | null>(null);
  useEffect(() => {
    if (en && !settings) return;
    function sync() {
      const current = readMetaPreference();
      setChoice(current);
      if (!en && !settings && current === 'granted') measureHomepage();
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, [en, settings]);

  function choose(value: 'granted' | 'denied') {
    const saved = saveMetaPreference(value);
    setChoice(saved);
    if (!en && !settings && saved === 'granted') measureHomepage();
  }

  if ((en && !settings) || !choice || (!settings && choice !== 'unset')) return null;
  const attempt = settings && choice === 'granted' ? homepageAttempt() : null;
  const button = 'rounded-full border border-[#DBC3A9] min-h-11 px-5 py-2 text-sm font-medium hover:bg-white/10 focus-visible:outline focus-visible:outline-2 cursor-pointer';
  return (
    <section aria-label={t('העדפות מדידה', 'Measurement preferences')} className="bg-[#211914] text-[#F7F4EE] px-5 py-5">
      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:gap-8">
        <div className="flex-1">
          <h2 className="text-base font-medium mb-1">{t('מדידת ביקורים בדף הבית', 'Measurement on the Hebrew home page')}</h2>
          <p className="text-sm leading-relaxed text-[#F2E6D7]">
            {t('רק באישורכם נדווח ל־Meta על ביקור בדף הבית לצורך מדידה בשני חשבונות פרסום המשמשים את המרפאה. Meta תקבל את כתובת האתר, כתובת ה־IP ופרטי הדפדפן. הדיווח נשלח ללא עוגיות וללא פרטי טפסים, תורים או טיפולים. אפשר לסרב ולהמשיך להזמין תור כרגיל.', 'This setting applies only to visits to the Hebrew home page in this browser tab. If you agree, Meta receives a general page visit for two clinic advertising accounts, the website address, your IP address and browser details. We send no cookies, form entries, appointment information or treatment choices with this report. Declining has no effect on requesting a visit.')}{' '}
            {!settings && <a href={href('/privacy#meta-privacy')} className="underline underline-offset-4">{t('מדיניות פרטיות ושינוי הבחירה', 'Privacy policy and preferences')}</a>}
          </p>
          {settings && <p role="status" className="text-sm mt-2">
            {choice === 'unavailable' ? t('המדידה חסומה בדפדפן זה.', 'Measurement is blocked in this browser.') :
              choice === 'granted' ? t('המדידה מאושרת בלשונית זו. אפשר לבטל בכל עת.', 'Measurement is on for this tab. You can turn it off at any time.') :
                choice === 'denied' ? t('המדידה כבויה בלשונית זו.', 'Measurement is off in this tab.') : t('טרם נבחרה העדפה. המדידה כבויה.', 'Measurement is off unless you opt in.')}
          </p>}
          {attempt && <p className="text-sm mt-2">
            {attempt === 'failed' ? t('לפחות אחת מבקשות המדידה נכשלה בדפדפן. אפשר להמשיך להשתמש באתר כרגיל.', 'At least one request failed. You can still use the site as usual.') :
              attempt === 'pending' ? t('הדפדפן שולח את בקשות המדידה.', 'Your browser is sending the requests.') :
                t('הדפדפן שלח את שתי בקשות המדידה לדף הבית. רק Meta יכולה לאשר שהביקור נרשם.', 'Your browser sent both requests for the Hebrew home page. Only Meta can confirm whether it recorded the visit.')}
          </p>}
        </div>
        {choice !== 'unavailable' && (
          <div className="flex flex-wrap gap-3">
            <button type="button" className={button} onClick={() => choose('denied')}>
              {choice === 'granted' ? t('ביטול האישור', 'Withdraw consent') : t('ללא מדידה', 'Decline')}
            </button>
            <button type="button" className={button} onClick={() => choose('granted')}>{t('אישור מדידה', 'Allow measurement')}</button>
          </div>
        )}
      </div>
    </section>
  );
}
