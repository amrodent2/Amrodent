import {useSiteLanguage} from '../siteLanguage';

import {FormEvent, useState, useId} from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Phone,
  ArrowLeft,
  Loader2
} from 'lucide-react';

import {OfficialLogo} from './OfficialLogo';

import {
  CALLBACK_WINDOWS,
  SITE_CONFIG,
  VERIFIED_TREATMENT_OPTIONS
} from '../config/siteConfig';

import {
  getStoredUtmParams,
  trackNonPiiEvent
} from '../lib/analytics';

// English labels are separate from the CRM's canonical treatment values.
// Indices match VERIFIED_TREATMENT_OPTIONS. Urgent visits are handled by phone.
const englishReasons: [string, string[]][] = [
  ['Dental implants', ['/dental-implants-jerusalem', '/computer-guided-implants', '/implants-low-bone', '/dental-implant-prices']],
  ['Restorative dentistry', ['/full-mouth-rehabilitation-jerusalem']],
  ['Temporary teeth after implant surgery', ['/same-day-implants']],
  ['All-on-4 or All-on-6', ['/all-on-4', '/all-on-6']],
  ['Single-tooth implant', ['/single-tooth-implant']],
  ['Bone graft or sinus lift', ['/bone-grafting', '/open-sinus-lift', '/closed-sinus-lift']],
  ['Sedation or dental anxiety', ['/deep-sedation', '/dental-anxiety']],
  ['Crowns or veneers', ['/dental-veneers', '/zirconia-crowns']],
  ['Clear aligners', ['/clear-aligners']],
  ['Root canal or wisdom tooth', ['/root-canal-treatment', '/wisdom-tooth-extraction']],
  ['Urgent dental care', []],
  ['General consultation', []]
];
const englishWindows = ['9 a.m. to noon', 'Noon to 4 p.m.', '', 'Any time during office hours'];

interface AppointmentFormProps {
  defaultTreatment?: string;
  sourcePageSlug: string;
  theme?: 'light' | 'dark';
  onNavigate?: (slug: string) => void;
}

interface FormState {
  fullName: string;
  phone: string;
  city: string;
  treatment: string;
  callbackWindow: string;
  consent: boolean;
  website_url: string;
}

export function AppointmentForm({
  defaultTreatment,
  sourcePageSlug,
  theme = 'light',
  onNavigate,
}: AppointmentFormProps) {

  const {en, t, href} = useSiteLanguage();
  const urgent = en && sourcePageSlug === '/emergency-dentist-jerusalem';
  const formId = useId();
  const reason = englishReasons.findIndex(([, routes]) => routes.includes(sourcePageSlug));
  const initialWindow = en ? '3' : CALLBACK_WINDOWS[0];

  const initialTreatment = en ? String(reason < 0 ? 11 : reason) :
    defaultTreatment &&
    VERIFIED_TREATMENT_OPTIONS.some(
      (t) => t === defaultTreatment
    )
      ? defaultTreatment
      : VERIFIED_TREATMENT_OPTIONS[0];

  const [form, setForm] = useState<FormState>({
    fullName: '',
    phone: '',
    city: t('ירושלים', ''),
    treatment: initialTreatment,
    callbackWindow: initialWindow,
    consent: false,
    website_url: '',
  });

  const [submitting, setSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  const [successInfo, setSuccessInfo] =
    useState<{referenceId: string} | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (submitting) return;

    setErrorMessage(null);

    if (form.fullName.trim().length < 2 || (en && !/\p{L}/u.test(form.fullName))) {
      setErrorMessage(t('אנא הזינו שם מלא.', 'Please enter your full name.'));
      return;
    }

    const cleanPhone =
      form.phone.replace(/[\s\-().]/g, '').replace(/^00972/, '+972').replace(/^972/, '+972').replace(/^\+9720?/, '0');

    if (!/^0[2-9]\d{7,8}$/.test(cleanPhone) || (en && /^0(\d)\1+$/.test(cleanPhone))) {
      setErrorMessage(
        t('אנא הזינו מספר טלפון ישראלי תקין.', 'Enter an Israeli number starting with 0 or +972. For a US or other international number, use WhatsApp or call +972 2 651 0251.')
      );
      return;
    }

    if (!form.consent) {
      setErrorMessage(
        t('יש לאשר את מדיניות הפרטיות לפני השליחה.', 'Please confirm your permission to call and accept the privacy policy.')
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/crm?action=website-lead', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          fullName: form.fullName.trim(),
          phone: cleanPhone,
          city: form.city.trim(),
          treatment: en ? VERIFIED_TREATMENT_OPTIONS[Number(form.treatment)] : form.treatment,
          callbackWindow: en ? CALLBACK_WINDOWS[Number(form.callbackWindow)] : form.callbackWindow,
          consent: form.consent,
          sourcePage: href(sourcePageSlug),
          website_url: form.website_url,
          utm: getStoredUtmParams(),
        }),
      });

      const data =
        await response.json().catch(() => null);

      if (!response.ok || (en ? data?.ok !== true : !data?.ok)) {
        setErrorMessage(
          en ? (response.status === 429
            ? 'Too many requests. Please call +972 2 651 0251 or try again later.'
            : 'We could not confirm your request. Please call +972 2 651 0251 or contact us on WhatsApp.')
          : data?.error ||
          'לא הצלחנו לשמור את הפנייה כרגע. אנא נסו שוב או התקשרו ישירות למרפאה במספר 02-6510251.'
        );
        return;
      }

      setSuccessInfo({
        referenceId: data.referenceId || ''
      });

      if (!en) trackNonPiiEvent(
        'appointment_submitted',
        {
          pagePath: sourcePageSlug,
          placement: 'appointment_form'
        }
      );

    } catch {
      setErrorMessage(
        t('אירעה שגיאת תקשורת. אנא התקשרו אלינו במספר 02-6510251.', 'We could not confirm your request. Please call +972 2 651 0251 or contact us on WhatsApp.')
      );

    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setSuccessInfo(null);
    setErrorMessage(null);

    setForm({
      fullName: '',
      phone: '',
      city: t('ירושלים', ''),
      treatment: initialTreatment,
      callbackWindow: initialWindow,
      consent: false,
      website_url: '',
    });
  }

  const inputBase =
    'amro-ivory-input w-full min-w-0 rounded-lg px-3 py-3 text-[16px] outline-none transition-all';

  const labelBase =
    'block text-[12px] font-medium text-[#66503F] mb-1.5';

  return (
    <section
      dir={en ? 'ltr' : 'rtl'}
      data-theme={theme}
      className="w-full max-w-3xl mx-auto"
    >

      <style>{`

        @keyframes amroIvoryGlow {
          0%, 100% {
            box-shadow:
              0 12px 30px rgba(104,75,48,.13),
              0 0 5px rgba(184,115,69,.15),
              inset 0 1px 2px rgba(255,255,255,.95);
          }

          50% {
            box-shadow:
              0 12px 30px rgba(104,75,48,.13),
              0 0 22px rgba(184,115,69,.35),
              inset 0 1px 2px rgba(255,255,255,.95);
          }
        }

        @keyframes amroIvoryButton {
          0%, 100% {
            box-shadow:
              0 4px 0 #855331,
              0 5px 12px rgba(184,115,69,.25);
          }

          50% {
            box-shadow:
              0 4px 0 #855331,
              0 5px 24px rgba(184,115,69,.65);
          }
        }

        @keyframes amroIvoryShine {
          0% {
            transform: translateX(-150%) skewX(-20deg);
          }

          65%, 100% {
            transform: translateX(450%) skewX(-20deg);
          }
        }

        .amro-ivory-card {
          background:
            radial-gradient(
              ellipse at top right,
              rgba(255,255,255,.95),
              transparent 60%
            ),
            linear-gradient(
              145deg,
              rgba(255,255,255,.82),
              rgba(239,228,214,.88)
            );

          border: 1px solid #C39A79;

          -webkit-backdrop-filter: blur(20px);
          backdrop-filter: blur(20px);

          animation:
            amroIvoryGlow 4s ease-in-out infinite;
        }

        .amro-ivory-input {
          background:
            linear-gradient(
              145deg,
              rgba(255,255,255,.9),
              rgba(255,255,255,.45)
            );

          border: 1px solid #CDB8A3;
          color: #28211B;
          min-height: 46px;

          box-shadow:
            inset 0 2px 5px rgba(99,73,48,.06),
            0 1px 1px rgba(255,255,255,.9);

          color-scheme: light;
        }

        .amro-ivory-input::placeholder {
          color: #897D72;
        }

        .amro-ivory-input:focus {
          border-color: #B87345;

          box-shadow:
            0 0 0 3px rgba(184,115,69,.14),
            0 0 12px rgba(184,115,69,.16);
        }

        .amro-ivory-input option {
          background: #FFFFFF;
          color: #28211B;
        }

        .amro-ivory-input:-webkit-autofill {
          -webkit-text-fill-color: #28211B;

          -webkit-box-shadow:
            0 0 0 1000px #FAF6EF inset;
        }

        .amro-ivory-submit {
          position: relative;
          overflow: hidden;

          background:
            linear-gradient(
              115deg,
              #925832,
              #B67C50 50%,
              #925832
            );

          color: #FFFFFF;

          animation:
            amroIvoryButton 2.8s ease-in-out infinite;
        }

        .amro-ivory-submit::after {
          content: '';
          position: absolute;
          pointer-events: none;
          top: 0;
          bottom: 0;
          left: 0;
          width: 30%;

          background:
            linear-gradient(
              90deg,
              transparent,
              rgba(255,255,255,.35),
              transparent
            );

          animation:
            amroIvoryShine 4s ease-in-out infinite;
        }

        .amro-ivory-submit:hover {
          filter: brightness(1.08);
        }

        .amro-ivory-submit:active {
          transform: translateY(2px);
        }

        .amro-ivory-submit:focus-visible {
          outline: 3px solid #805331;
          outline-offset: 4px;
        }

        .amro-ivory-submit:disabled {
          opacity: .7;
          cursor: wait;
          animation: none;
        }

        .amro-ivory-submit:disabled::after {
          display: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .amro-ivory-card,
          .amro-ivory-submit,
          .amro-ivory-submit::after {
            animation: none !important;
            transition: none !important;
          }
        }

      `}</style>

      <div className="amro-ivory-card relative rounded-[20px] md:rounded-[28px] p-4 sm:p-7 md:p-8 text-[#28211B]">

        {/* Official AmroDent Logo */}

        <div className="flex justify-center items-center mb-4">

          <OfficialLogo tone="dark" />

        </div>

        {/* Compact Header */}

        <div className="text-center mb-5">

          <h2
            style={{
              fontFamily: 'Arial, sans-serif'
            }}
            className="text-[23px] sm:text-3xl font-semibold leading-tight text-[#28211B]"
          >

            {t('לתיאום פגישת ייעוץ', urgent ? 'Nonurgent requests only' : 'Request a call')}

          </h2>

          <p className="text-sm text-[#754322] mt-2 leading-relaxed">

            {urgent && <span className="block font-semibold mb-2">
              For urgent care, <a href={SITE_CONFIG.phoneHref} className="underline">call the clinic</a>. For a medical emergency in Israel, <a href="tel:101" className="underline">call 101</a>. Do not wait for a callback.
            </span>}
            {t('נחזור אליכם בשעות הפעילות. התור ייקבע רק לאחר אישור בשיחה.', 'We’ll call during office hours to discuss your visit. Your appointment is confirmed only after we speak with you.')}

          </p>

          <div className="h-px w-20 mx-auto mt-4 bg-gradient-to-r from-transparent via-[#B87345] to-transparent" />

        </div>

        {successInfo ? (

          <div
            role="status"
            aria-live="polite"
            className="text-center py-6 space-y-4"
          >

            <CheckCircle2
              className="w-12 h-12 mx-auto text-[#A66B43]"
              aria-hidden="true"
            />

            <h3 className="text-2xl font-semibold">

              {t('פנייתכם נקלטה בהצלחה', 'We received your request')}

            </h3>

            <p className="text-sm text-[#66503F]">

              {t('תודה', 'Thank you')}, {form.fullName.trim()}.
              {t('נחזור אליכם טלפונית לתיאום. עדיין לא נקבע תור.', 'We’ll call to arrange a visit. Your appointment has not been confirmed yet.')}
              {form.callbackWindow && <span className="block mt-1">{t('זמן השיחה המועדף שבחרתם', 'Preferred callback time')} · {en ? englishWindows[Number(form.callbackWindow)] : form.callbackWindow}</span>}

            </p>

            {successInfo.referenceId && (

              <p className="text-xs text-[#66503F]">

                {t('מספר פנייה:', 'Reference')} {successInfo.referenceId}

              </p>

            )}

            <a
              href={SITE_CONFIG.phoneHref}
              onClick={() =>
                !en && trackNonPiiEvent('phone_click', {
                  pagePath: sourcePageSlug,
                  placement: 'form_success'
                })
              }
              className="inline-flex items-center gap-2 text-[#93562E] underline"
            >

              <Phone
                className="w-4 h-4"
                aria-hidden="true"
              />

              <span dir="ltr">
                {t(SITE_CONFIG.phoneDisplay, '+972 2 651 0251')}
              </span>

            </a>

            <div>

              <button
                type="button"
                onClick={resetForm}
                className="text-sm text-[#93562E] underline cursor-pointer"
              >

                {t('שליחת פנייה נוספת', 'Send another request')}

              </button>

            </div>

          </div>

        ) : (

          <form
            onSubmit={handleSubmit}
            method={en ? 'post' : undefined}
            action={en ? '/api/crm?action=website-lead' : undefined}
            noValidate
            className="space-y-4"
          >

            {en && <noscript>Enable JavaScript to request a call online, or call +972 2 651 0251.</noscript>}
            {/* Anti-spam field */}

            <div className="hidden" aria-hidden="true">

              <label htmlFor={`${formId}-website`}>
                Website
              </label>

              <input
                id={`${formId}-website`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website_url}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    website_url: e.target.value
                  }))
                }
              />

            </div>

            {/* Compact mobile grid */}

            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-x-3 gap-y-4">

              <div className="min-w-0">

                <label
                  htmlFor={`${formId}-name`}
                  className={labelBase}
                >

                  {t('שם מלא *', 'Full name *')}

                </label>

                <input
                  id={`${formId}-name`}
                  type="text"
                  required
                  autoComplete="name"
                  placeholder={t('שם מלא', 'Full name')}
                  maxLength={en ? 120 : undefined}
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      fullName: e.target.value
                    }))
                  }
                  className={inputBase}
                />

              </div>

              <div className="min-w-0">

                <label
                  htmlFor={`${formId}-phone`}
                  className={labelBase}
                >

                  {t('מספר טלפון *', 'Israeli phone number *')}

                </label>

                <input
                  id={`${formId}-phone`}
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  dir="ltr"
                  placeholder={t('050-0000000', '05X XXX XXXX or +972…')}
                  maxLength={en ? 40 : undefined}
                  value={form.phone}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      phone: e.target.value
                    }))
                  }
                  className={`${inputBase} tabular-nums`}
                />

              </div>

              <div className="min-w-0">

                <label
                  htmlFor={`${formId}-city`}
                  className={labelBase}
                >

                  {t('עיר מגורים', 'City (optional)')}

                </label>

                <input
                  id={`${formId}-city`}
                  type="text"
                  autoComplete="address-level2"
                  placeholder={t('ירושלים', 'Jerusalem')}
                  maxLength={en ? 80 : undefined}
                  value={form.city}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      city: e.target.value
                    }))
                  }
                  className={inputBase}
                />

              </div>

              <div className="min-w-0">

                <label
                  htmlFor={`${formId}-callback`}
                  className={labelBase}
                >

                  {t('זמן נוח לחזרה', 'Preferred time in Jerusalem')}

                </label>

                <select
                  id={`${formId}-callback`}
                  value={form.callbackWindow}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      callbackWindow: e.target.value
                    }))
                  }
                  className={`${inputBase} cursor-pointer`}
                >

                  {CALLBACK_WINDOWS.map((win, index) => en && !englishWindows[index] ? null : (

                    <option key={win} value={en ? String(index) : win}>
                      {t(win, englishWindows[index])}
                    </option>

                  ))}

                </select>

              </div>

            </div>

            {en && <p className="text-xs leading-relaxed text-[#66503F]">
              For a US or other international number, please use{' '}
              <a className="underline" href={SITE_CONFIG.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              {' '}or call <a className="underline whitespace-nowrap" href={SITE_CONFIG.phoneHref}>+972 2 651 0251</a>.
            </p>}

            {/* Treatment Selection */}

            <div>

              <label
                htmlFor={`${formId}-treatment`}
                className={labelBase}
              >

                {t('סוג הטיפול המבוקש', 'Reason for visit')}

              </label>

              <select
                id={`${formId}-treatment`}
                value={form.treatment}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    treatment: e.target.value
                  }))
                }
                className={`${inputBase} cursor-pointer`}
              >

                {VERIFIED_TREATMENT_OPTIONS.map((opt, index) => en && index === 10 ? null : (

                  <option key={opt} value={en ? String(index) : opt}>
                    {t(opt, englishReasons[index][0])}
                  </option>

                ))}

              </select>

            </div>

            {/* Privacy Consent */}

            <div className="rounded-lg border border-[#CDB8A3]/70 bg-white/35 p-3">

              <label className="flex items-start gap-2.5 text-[11px] leading-relaxed cursor-pointer">

                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      consent: e.target.checked
                    }))
                  }
                  className="mt-0.5 w-4 h-4 shrink-0 accent-[#A66B43]"
                />

                <span className="text-[#66503F]">

                  {t('אני מאשר/ת למרפאת AmroDent לחזור אליי טלפונית לצורך תיאום ייעוץ, ומסכים/ה ל', 'I agree to a call from AmroDent to arrange a consultation and accept the ')}

                  <a
                    href={href('/privacy')}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('/privacy');
                      }
                    }}
                    className="text-[#805331] underline underline-offset-2"
                  >

                    {t('מדיניות הפרטיות', 'privacy policy')}

                  </a>

                  {t('. אנא הימנעו ממסירת מידע רפואי רגיש בטופס.', '. Please leave out sensitive medical information. This form is for nonurgent requests.')}

                </span>

              </label>

            </div>

            {/* Error Message */}

            {errorMessage && (

              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900"
              >

                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />

                <span>{errorMessage}</span>

              </div>

            )}

            {/* 3D Copper Submit Button */}

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="amro-ivory-submit w-full rounded-xl px-4 py-4 text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all"
            >

              {submitting ? (

                <>

                  <Loader2
                    className="w-5 h-5 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />

                  {t('שולח פנייה...', 'Sending…')}

                </>

              ) : (

                <>

                  {t('שליחת בקשה לייעוץ', 'Request my call')}

                  <ArrowLeft
                    className={en ? 'w-5 h-5 rotate-180' : 'w-5 h-5'}
                    aria-hidden="true"
                  />

                </>

              )}

            </button>

            {/* Direct Phone */}

            <div className="text-center pt-2">

              <a
                href={SITE_CONFIG.phoneHref}
                onClick={() =>
                  !en && trackNonPiiEvent('phone_click', {
                    pagePath: sourcePageSlug,
                    placement: 'form_inline'
                  })
                }
                className="inline-flex items-center gap-2 text-[#805331] text-sm font-medium hover:underline"
              >

                <Phone
                  className="w-4 h-4"
                  aria-hidden="true"
                />

                <span>{t('או חייגו', 'Or call')}</span>

                <span dir="ltr" className="tabular-nums">

                  {t(SITE_CONFIG.phoneDisplay, '+972 2 651 0251')}

                </span>

              </a>

            </div>

          </form>

        )}

      </div>

    </section>
  );
}
