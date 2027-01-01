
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
      form.phone.replace(/[\s\-().]/g, '').replace(/^00972/, '+972').replace(/^972/, '+972').replace(/^\+9720?/, '0');

    if (!/^0[2-9]\d{7,8}$/.test(cleanPhone)) {
      setErrorMessage(
        'אנא הזינו מספר טלפון ישראלי תקין.'
      );
      return;
    }

    if (!form.consent) {
      setErrorMessage(
        'יש לאשר את מדיניות הפרטיות לפני השליחה.'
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
        'אירעה שגיאת תקשורת. אנא התקשרו אלינו במספר 02-6510251.'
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
    'amro-ivory-input w-full min-w-0 rounded-lg px-3 py-3 text-[16px] outline-none transition-all';

  const labelBase =
    'block text-[12px] font-medium text-[#66503F] mb-1.5';

  return (
    <section
      dir="rtl"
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

            לתיאום פגישת ייעוץ

          </h2>

          <p className="text-sm text-[#754322] mt-2 leading-relaxed">

            נחזור אליכם בשעות הפעילות. התור ייקבע רק לאחר אישור בשיחה.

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

              פנייתכם נקלטה בהצלחה

            </h3>

            <p className="text-sm text-[#66503F]">

              תודה, {form.fullName.trim()}.
              נחזור אליכם טלפונית לתיאום. עדיין לא נקבע תור.
              {form.callbackWindow && <span className="block mt-1">זמן השיחה המועדף שבחרתם · {form.callbackWindow}</span>}

            </p>

            {successInfo.referenceId && (

              <p className="text-xs text-[#66503F]">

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
              className="inline-flex items-center gap-2 text-[#93562E] underline"
            >

              <Phone
                className="w-4 h-4"
                aria-hidden="true"
              />

              <span dir="ltr">
                {SITE_CONFIG.phoneDisplay}
              </span>

            </a>

            <div>

              <button
                type="button"
                onClick={resetForm}
                className="text-sm text-[#93562E] underline cursor-pointer"
              >

                שליחת פנייה נוספת

              </button>

            </div>

          </div>

        ) : (

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4"
          >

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

                  שם מלא *

                </label>

                <input
                  id={`${formId}-name`}
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="שם מלא"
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
                  className={`${inputBase} tabular-nums`}
                />

              </div>

              <div className="min-w-0">

                <label
                  htmlFor={`${formId}-city`}
                  className={labelBase}
                >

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

              <div className="min-w-0">

                <label
                  htmlFor={`${formId}-callback`}
                  className={labelBase}
                >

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

            {/* Treatment Selection */}

            <div>

              <label
                htmlFor={`${formId}-treatment`}
                className={labelBase}
              >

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
                    className="text-[#805331] underline underline-offset-2"
                  >

                    מדיניות הפרטיות

                  </a>

                  . אנא הימנעו ממסירת מידע רפואי רגיש בטופס.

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

            {/* Direct Phone */}

            <div className="text-center pt-2">

              <a
                href={SITE_CONFIG.phoneHref}
                onClick={() =>
                  trackNonPiiEvent('phone_click', {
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

                <span>או חייגו</span>

                <span dir="ltr" className="tabular-nums">

                  {SITE_CONFIG.phoneDisplay}

                </span>

              </a>

            </div>

          </form>

        )}

      </div>

    </section>
  );
}
