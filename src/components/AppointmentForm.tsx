
import {FormEvent, useState, useId} from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Phone,
  User,
  MapPin,
  Clock,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  Loader2
} from 'lucide-react';

import {
  CALLBACK_WINDOWS,
  SITE_CONFIG,
  VERIFIED_TREATMENT_OPTIONS
} from '../config/siteConfig';

import {
  getStoredUtmParams,
  trackNonPiiEvent
} from '../lib/analytics';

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

  const formId = useId();

  const initialTreatment =
    defaultTreatment &&
    VERIFIED_TREATMENT_OPTIONS.some(
      (t) => t === defaultTreatment
    )
      ? defaultTreatment
      : VERIFIED_TREATMENT_OPTIONS[0];

  const [form, setForm] = useState<FormState>({
    fullName: '',
    phone: '',
    city: 'ירושלים',
    treatment: initialTreatment,
    callbackWindow: CALLBACK_WINDOWS[0],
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

    if (form.fullName.trim().length < 2) {
      setErrorMessage('אנא הזינו שם מלא.');
      return;
    }

    const cleanPhone =
      form.phone.replace(/[\s\-()]/g, '');

    if (!/^(\+972|0)[2-9]\d{7,8}$/.test(cleanPhone)) {
      setErrorMessage(
        'אנא הזינו מספר טלפון ישראלי תקין (לדוגמה 050-0000000 או 02-6510251).'
      );
      return;
    }

    if (!form.consent) {
      setErrorMessage(
        'יש לאשר את תנאי יצירת הקשר ומדיניות הפרטיות לפני השליחה.'
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          city: form.city.trim(),
          treatment: form.treatment,
          callbackWindow: form.callbackWindow,
          consent: form.consent,
          sourcePage: sourcePageSlug,
          website_url: form.website_url,
          utm: getStoredUtmParams(),
        }),
      });

      const data =
        await response.json().catch(() => null);

      if (!response.ok || !data?.ok) {
        setErrorMessage(
          data?.error ||
          'לא הצלחנו לשמור את הפנייה כרגע. אנא נסו שוב או התקשרו ישירות למרפאה במספר 02-6510251.'
        );
        return;
      }

      setSuccessInfo({
        referenceId: data.referenceId || ''
      });

      trackNonPiiEvent(
        'appointment_submitted',
        {
          pagePath: sourcePageSlug,
          placement: 'appointment_form'
        }
      );

    } catch {
      setErrorMessage(
        'אירעה שגיאת תקשורת בעת שליחת הטופס. אנא התקשרו אלינו ישירות למספר 02-6510251.'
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
      city: 'ירושלים',
      treatment: initialTreatment,
      callbackWindow: CALLBACK_WINDOWS[0],
      consent: false,
      website_url: '',
    });
  }

  const inputBase =
    'amrodent-glass-input w-full rounded-xl border px-4 py-4 text-[16px] outline-none transition-all duration-300';

  const labelBase =
    'flex items-center gap-2 text-[13px] font-medium text-[#E6C7AD] mb-2';

  return (
    <section
      dir="rtl"
      data-theme={theme}
      className="amrodent-luxury-form relative isolate w-full max-w-4xl mx-auto"
    >

      <style>{`

        @keyframes amroGlassEntrance {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes amroCopperGlow {
          0%, 100% {
            box-shadow:
              0 0 12px rgba(184,115,69,.16),
              0 24px 55px rgba(0,0,0,.3),
              inset 0 1px 0 rgba(255,255,255,.1);
          }
          50% {
            box-shadow:
              0 0 30px rgba(184,115,69,.35),
              0 24px 55px rgba(0,0,0,.3),
              inset 0 1px 0 rgba(255,255,255,.16);
          }
        }

        @keyframes amroButtonPulse {
          0%, 100% {
            box-shadow:
              0 5px 0 #754628,
              0 8px 18px rgba(184,115,69,.25);
          }
          50% {
            box-shadow:
              0 5px 0 #754628,
              0 8px 28px rgba(218,162,112,.65);
          }
        }

        @keyframes amroButtonShine {
          0% {
            transform: translateX(-150%) skewX(-20deg);
          }
          60%, 100% {
            transform: translateX(450%) skewX(-20deg);
          }
        }

        .amrodent-glass-card {
          background:
            radial-gradient(
              ellipse at top right,
              rgba(184,115,69,.23),
              transparent 55%
            ),
            radial-gradient(
              ellipse at bottom left,
              rgba(184,115,69,.10),
              transparent 50%
            ),
            linear-gradient(
              145deg,
              #29231f,
              #141210 65%,
              #1e1814
            );

          border: 1px solid rgba(209,157,114,.5);

          animation:
            amroGlassEntrance .65s ease-out,
            amroCopperGlow 4s ease-in-out infinite;

          -webkit-backdrop-filter: blur(18px);
          backdrop-filter: blur(18px);
        }

        .amrodent-glass-input {
          background: linear-gradient(
            145deg,
            rgba(255,255,255,.075),
            rgba(255,255,255,.025)
          );

          border-color: rgba(209,157,114,.3);
          color: #F7F4EE;

          box-shadow:
            inset 0 2px 5px rgba(0,0,0,.16),
            0 1px 0 rgba(255,255,255,.04);

          color-scheme: dark;
        }

        .amrodent-glass-input::placeholder {
          color: #B5A79B;
        }

        .amrodent-glass-input:hover {
          border-color: rgba(209,157,114,.6);
        }

        .amrodent-glass-input:focus {
          border-color: #DDA77B;
          background-color: rgba(255,255,255,.07);

          box-shadow:
            0 0 0 3px rgba(184,115,69,.12),
            0 0 15px rgba(184,115,69,.2);
        }

        .amrodent-glass-input option {
          background: #211B17;
          color: #F7F4EE;
        }

        .amrodent-glass-input:-webkit-autofill {
          -webkit-text-fill-color: #F7F4EE;
          -webkit-box-shadow:
            0 0 0 1000px #30251e inset;
        }

        .amrodent-gold-submit {
          position: relative;
          overflow: hidden;

          background: linear-gradient(
            115deg,
            #B77A4F 0%,
            #E8BE98 48%,
            #C18A5F 100%
          );

          color: #21150E;

          animation:
            amroButtonPulse 2.8s ease-in-out infinite;
        }

        .amrodent-gold-submit::after {
          content: '';
          position: absolute;
          pointer-events: none;
          top: 0;
          bottom: 0;
          left: 0;
          width: 35%;

          background: linear-gradient(
            90deg,
            transparent,
            rgba(255,255,255,.38),
            transparent
          );

          animation:
            amroButtonShine 4s ease-in-out infinite;
        }

        .amrodent-gold-submit:hover {
          filter: brightness(1.1);
          transform: translateY(-2px);
        }

        .amrodent-gold-submit:active {
          transform: translateY(3px);
        }

        .amrodent-gold-submit:disabled {
          animation: none;
          cursor: wait;
          opacity: .75;
          transform: none;
        }

        .amrodent-gold-submit:disabled::after {
          animation: none;
          display: none;
        }

        .amrodent-gold-submit:focus-visible {
          outline: 3px solid #F7F4EE;
          outline-offset: 4px;
        }

        @media (prefers-reduced-motion: reduce) {
          .amrodent-glass-card,
          .amrodent-gold-submit,
          .amrodent-gold-submit::after {
            animation: none !important;
            transition: none !important;
          }
        }

      `}</style>

      <div className="amrodent-glass-card relative overflow-hidden rounded-[24px] md:rounded-[32px] p-5 sm:p-8 md:p-10 text-[#F7F4EE]">

        {/* Copper decorative line */}

        <div
          aria-hidden="true"
          className="absolute top-0 left-[15%] right-[15%] h-px bg-gradient-to-r from-transparent via-[#E8BE98] to-transparent"
        />

        {/* Premium header */}

        <div className="text-center mb-9">

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl border border-[#B87345]/50 bg-[#B87345]/10 mb-5 shadow-lg">

            <Sparkles
              className="w-7 h-7 text-[#E8BE98]"
              aria-hidden="true"
            />

          </div>

          <p
            dir="ltr"
            className="text-[#D6A47B] text-xs tracking-[0.35em] font-medium mb-3"
          >
            AMRODENT
          </p>

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-medium leading-tight text-[#F7F4EE]">

            לתיאום פגישת ייעוץ

          </h2>

          <p className="text-[#D6A47B] text-base mt-3">

            הצעד הראשון לחיוך חדש

          </p>

          <div className="h-px w-24 mx-auto mt-6 bg-gradient-to-r from-transparent via-[#B87345] to-transparent" />

        </div>

        {successInfo ? (

          <div
            role="status"
            aria-live="polite"
            className="text-center py-8 space-y-5"
          >

            <div className="w-20 h-20 rounded-full mx-auto bg-[#B87345]/15 border border-[#D6A47B]/50 flex items-center justify-center">

              <CheckCircle2
                className="w-10 h-10 text-[#E8BE98]"
                aria-hidden="true"
              />

            </div>

            <h3 className="font-display text-3xl text-[#F7F4EE]">

              פנייתכם נקלטה בהצלחה

            </h3>

            <p className="text-[#E6D4C5] leading-relaxed">

              תודה, {form.fullName.trim()}.

              נחזור אליכם טלפונית{' '}

              {form.callbackWindow
                ? `בטווח: ${form.callbackWindow}`
                : 'בהקדם'}.

            </p>

            {successInfo.referenceId && (

              <p className="text-sm text-[#D6A47B]">

                מספר פנייה: {successInfo.referenceId}

              </p>

            )}

            <a
              href={SITE_CONFIG.phoneHref}
              onClick={() =>
                trackNonPiiEvent('phone_click', {
                  pagePath: sourcePageSlug,
                  placement: 'form_success'
                })
              }
              className="inline-flex items-center gap-2 text-[#E8BE98] underline underline-offset-4"
            >

              <Phone className="w-4 h-4" />

              <span dir="ltr">
                {SITE_CONFIG.phoneDisplay}
              </span>

            </a>

            <div>

              <button
                type="button"
                onClick={resetForm}
                className="text-sm text-[#D6A47B] underline underline-offset-4 cursor-pointer"
              >

                שליחת פנייה נוספת

              </button>

            </div>

          </div>

        ) : (

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6"
          >

            {/* Anti-spam honeypot */}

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              {/* Full name */}

              <div>

                <label
                  htmlFor={`${formId}-name`}
                  className={labelBase}
                >

                  <User
                    className="w-4 h-4 text-[#D6A47B]"
                    aria-hidden="true"
                  />

                  שם מלא *

                </label>

                <input
                  id={`${formId}-name`}
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="ישראל ישראלי"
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

              {/* Phone */}

              <div>

                <label
                  htmlFor={`${formId}-phone`}
                  className={labelBase}
                >

                  <Phone
                    className="w-4 h-4 text-[#D6A47B]"
                    aria-hidden="true"
                  />

                  מספר טלפון *

                </label>

                <input
                  id={`${formId}-phone`}
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  dir="ltr"
                  placeholder="050-0000000"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      phone: e.target.value
                    }))
                  }
                  className={`${inputBase} text-right tabular-nums`}
                />

              </div>

              {/* City */}

              <div>

                <label
                  htmlFor={`${formId}-city`}
                  className={labelBase}
                >

                  <MapPin
                    className="w-4 h-4 text-[#D6A47B]"
                    aria-hidden="true"
                  />

                  עיר מגורים

                </label>

                <input
                  id={`${formId}-city`}
                  type="text"
                  autoComplete="address-level2"
                  placeholder="ירושלים"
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

              {/* Callback time */}

              <div>

                <label
                  htmlFor={`${formId}-callback`}
                  className={labelBase}
                >

                  <Clock
                    className="w-4 h-4 text-[#D6A47B]"
                    aria-hidden="true"
                  />

                  זמן נוח לחזרה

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

                  {CALLBACK_WINDOWS.map((win) => (

                    <option key={win} value={win}>
                      {win}
                    </option>

                  ))}

                </select>

              </div>

            </div>

            {/* Treatment */}

            <div>

              <label
                htmlFor={`${formId}-treatment`}
                className={labelBase}
              >

                <Sparkles
                  className="w-4 h-4 text-[#D6A47B]"
                  aria-hidden="true"
                />

                סוג הטיפול המבוקש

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

                {VERIFIED_TREATMENT_OPTIONS.map((opt) => (

                  <option key={opt} value={opt}>
                    {opt}
                  </option>

                ))}

              </select>

            </div>

            {/* Privacy consent */}

            <div className="rounded-xl border border-[#B87345]/25 bg-white/[0.035] p-4">

              <label className="flex items-start gap-3 cursor-pointer text-xs leading-relaxed">

                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      consent: e.target.checked
                    }))
                  }
                  className="mt-1 w-5 h-5 shrink-0 accent-[#B87345]"
                />

                <span className="text-[#D9C9BC]">

                  אני מאשר/ת למרפאת AmroDent לחזור אליי
                  טלפונית לצורך תיאום ייעוץ, ומסכים/ה ל

                  <a
                    href="/privacy"
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('/privacy');
                      }
                    }}
                    className="text-[#E8BE98] underline underline-offset-4"
                  >

                    מדיניות הפרטיות

                  </a>

                  . אנא הימנעו ממסירת מידע רפואי רגיש בטופס.

                </span>

              </label>

            </div>

            {/* Error message */}

            {errorMessage && (

              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-[#FFD2C9]"
              >

                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />

                <span>{errorMessage}</span>

              </div>

            )}

            {/* Premium 3D submit button */}

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="amrodent-gold-submit w-full rounded-xl px-5 py-5 text-base sm:text-lg font-bold flex items-center justify-center gap-3 transition-transform duration-200 cursor-pointer"
            >

              {submitting ? (

                <>

                  <Loader2
                    className="w-5 h-5 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />

                  שולח פנייה...

                </>

              ) : (

                <>

                  שליחת בקשה לייעוץ

                  <ArrowLeft
                    className="w-5 h-5"
                    aria-hidden="true"
                  />

                </>

              )}

            </button>

            {/* Privacy note */}

            <div className="flex items-center justify-center gap-2 text-[#C8B5A4] text-[11px] pt-1">

              <ShieldCheck
                className="w-4 h-4 text-[#D6A47B]"
                aria-hidden="true"
              />

              הפרטים מיועדים לתיאום פגישת ייעוץ

            </div>

            {/* Direct call */}

            <div className="text-center pt-5 border-t border-[#B87345]/20">

              <p className="text-xs text-[#B9AA9D] mb-2">

                מעדיפים לדבר איתנו ישירות?

              </p>

              <a
                href={SITE_CONFIG.phoneHref}
                onClick={() =>
                  trackNonPiiEvent('phone_click', {
                    pagePath: sourcePageSlug,
                    placement: 'form_inline'
                  })
                }
                className="inline-flex items-center justify-center gap-2 text-[#E8BE98] text-xl font-medium hover:text-white transition-colors"
              >

                <Phone
                  className="w-5 h-5"
                  aria-hidden="true"
                />

                <span dir="ltr" className="tabular-nums">

                  {SITE_CONFIG.phoneDisplay}

                </span>

              </a>

              <p className="mt-4 text-[11px] tracking-wide text-[#B9AA9D]">

                עמק רפאים 43 · המושבה הגרמנית · ירושלים

              </p>

            </div>

          </form>

        )}

      </div>

    </section>
  );
}
