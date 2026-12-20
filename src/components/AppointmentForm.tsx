import {FormEvent, useState} from 'react';
import {CheckCircle2, AlertCircle, Phone} from 'lucide-react';
import {CALLBACK_WINDOWS, SITE_CONFIG, VERIFIED_TREATMENT_OPTIONS} from '../config/siteConfig';
import {getStoredUtmParams, trackNonPiiEvent} from '../lib/analytics';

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
  const initialTreatment =
    defaultTreatment && VERIFIED_TREATMENT_OPTIONS.some((t) => t === defaultTreatment)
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{referenceId: string} | null>(null);

  const isDark = theme === 'dark';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (form.fullName.trim().length < 2) {
      setErrorMessage('אנא הזינו שם מלא.');
      return;
    }
    const cleanPhone = form.phone.replace(/[\s\-()]/g, '');
    if (!/^(\+972|0)[2-9]\d{7,8}$/.test(cleanPhone)) {
      setErrorMessage('אנא הזינו מספר טלפון ישראלי תקין (לדוגמה 050-0000000 או 02-6510251).');
      return;
    }
    if (!form.consent) {
      setErrorMessage('יש לאשר את תנאי יצירת הקשר ומדיניות הפרטיות לפני השליחה.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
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

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok) {
        setErrorMessage(
          data?.error ||
            'לא הצלחנו לשמור את הפנייה כרגע. אנא נסו שוב או התקשרו ישירות למרפאה במספר 02-6510251.'
        );
        return;
      }

      setSuccessInfo({referenceId: data.referenceId || ''});
      trackNonPiiEvent('appointment_submitted', {pagePath: sourcePageSlug, placement: 'appointment_form'});
    } catch {
      setErrorMessage('אירעה שגיאת תקשורת בעת שליחת הטופס. אנא התקשרו אלינו ישירות למספר 02-6510251.');
    } finally {
      setSubmitting(false);
    }
  }

  if (successInfo) {
    return (
      <div role="status" aria-live="polite" className="py-8 border-y border-[#B87345]/50 space-y-4">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-6 h-6 text-[#B87345] shrink-0 mt-1" aria-hidden="true" />
          <div className="space-y-3">
            <h3 className={`font-display text-3xl font-normal ${isDark ? 'text-[#F7F4EE]' : 'text-[#141210]'}`}>
              פנייתכם נקלטה בהצלחה
            </h3>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-[#E8DFD0]/85' : 'text-[#5F584E]'}`}>
              תודה, {form.fullName.trim()}. נחזור אליכם טלפונית{' '}
              {form.callbackWindow ? `בטווח: ${form.callbackWindow}` : 'בהקדם'}.
            </p>
            {successInfo.referenceId && (
              <p className={`text-xs tabular-nums ${isDark ? 'text-[#E8DFD0]/65' : 'text-[#5F584E]'}`}>
                מספר פנייה: {successInfo.referenceId}
              </p>
            )}
            <div className="pt-2 flex flex-wrap items-center gap-6 text-sm">
              <a
                href={SITE_CONFIG.phoneHref}
                onClick={() => trackNonPiiEvent('phone_click', {pagePath: sourcePageSlug, placement: 'form_success'})}
                className="inline-flex items-center gap-2 text-[#B87345] underline underline-offset-4"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums" dir="ltr">{SITE_CONFIG.phoneDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSuccessInfo(null);
                  setForm({
                    fullName: '',
                    phone: '',
                    city: 'ירושלים',
                    treatment: initialTreatment,
                    callbackWindow: CALLBACK_WINDOWS[0],
                    consent: false,
                    website_url: '',
                  });
                }}
                className={`underline underline-offset-4 text-xs cursor-pointer ${
                  isDark ? 'text-[#E8DFD0]/75' : 'text-[#5F584E]'
                }`}
              >
                שליחת פנייה נוספת
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Swiss luxury minimalist underline inputs
  const inputBase = isDark
    ? 'w-full bg-transparent border-0 border-b border-[#F7F4EE]/25 text-[#F7F4EE] placeholder:text-[#E8DFD0]/40 px-0 py-3.5 text-[15px] focus:outline-none focus:border-[#B87345] transition-colors rounded-none'
    : 'w-full bg-transparent border-0 border-b border-[#141210]/25 text-[#141210] placeholder:text-[#5F584E]/60 px-0 py-3.5 text-[15px] focus:outline-none focus:border-[#B87345] transition-colors rounded-none';

  const labelBase = `block text-[12px] tracking-wide mb-1 ${isDark ? 'text-[#E8DFD0]/75' : 'text-[#5F584E]'}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-url-${sourcePageSlug}`}>Website</label>
        <input
          id={`website-url-${sourcePageSlug}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website_url}
          onChange={(e) => setForm((s) => ({...s, website_url: e.target.value}))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-7">
        <div>
          <label htmlFor={`fullName-${sourcePageSlug}`} className={labelBase}>
            שם מלא *
          </label>
          <input
            id={`fullName-${sourcePageSlug}`}
            type="text"
            required
            autoComplete="name"
            placeholder="ישראל ישראלי"
            value={form.fullName}
            onChange={(e) => setForm((s) => ({...s, fullName: e.target.value}))}
            className={inputBase}
          />
        </div>

        <div>
          <label htmlFor={`phone-${sourcePageSlug}`} className={labelBase}>
            מספר טלפון *
          </label>
          <input
            id={`phone-${sourcePageSlug}`}
            type="tel"
            required
            autoComplete="tel"
            dir="ltr"
            placeholder="050-0000000"
            value={form.phone}
            onChange={(e) => setForm((s) => ({...s, phone: e.target.value}))}
            className={`${inputBase} text-right tabular-nums`}
          />
        </div>

        <div>
          <label htmlFor={`city-${sourcePageSlug}`} className={labelBase}>
            עיר מגורים
          </label>
          <input
            id={`city-${sourcePageSlug}`}
            type="text"
            autoComplete="address-level2"
            placeholder="ירושלים"
            value={form.city}
            onChange={(e) => setForm((s) => ({...s, city: e.target.value}))}
            className={inputBase}
          />
        </div>

        <div>
          <label htmlFor={`callback-${sourcePageSlug}`} className={labelBase}>
            זמן נוח לחזרה
          </label>
          <select
            id={`callback-${sourcePageSlug}`}
            value={form.callbackWindow}
            onChange={(e) => setForm((s) => ({...s, callbackWindow: e.target.value}))}
            className={`${inputBase} cursor-pointer ${isDark ? '[&>option]:bg-[#141210]' : '[&>option]:bg-[#F7F4EE]'}`}
          >
            {CALLBACK_WINDOWS.map((win) => (
              <option key={win} value={win}>
                {win}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`treatment-${sourcePageSlug}`} className={labelBase}>
          סוג הטיפול המבוקש
        </label>
        <select
          id={`treatment-${sourcePageSlug}`}
          value={form.treatment}
          onChange={(e) => setForm((s) => ({...s, treatment: e.target.value}))}
          className={`${inputBase} cursor-pointer ${isDark ? '[&>option]:bg-[#141210]' : '[&>option]:bg-[#F7F4EE]'}`}
        >
          {VERIFIED_TREATMENT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="flex items-start gap-3 cursor-pointer text-xs leading-relaxed">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(e) => setForm((s) => ({...s, consent: e.target.checked}))}
            className="mt-0.5 w-4 h-4 accent-[#B87345] shrink-0"
          />
          <span className={isDark ? 'text-[#E8DFD0]/75' : 'text-[#5F584E]'}>
            אני מאשר/ת למרפאת AmroDent לחזור אליי טלפונית לצורך תיאום ייעוץ, ומסכים/ה ל
            <a
              href="/privacy"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/privacy');
                }
              }}
              className={`underline underline-offset-4 ${isDark ? 'text-[#F7F4EE]' : 'text-[#141210]'}`}
            >
              מדיניות הפרטיות
            </a>
            . אנא הימנעו ממסירת מידע רפואי רגיש בטופס.
          </span>
        </label>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className={`flex items-start gap-2.5 py-3 px-4 text-xs border border-[#B87345]/45 ${
            isDark ? 'bg-[#B87345]/10 text-[#F7F4EE]' : 'bg-[#B87345]/8 text-[#141210]'
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B87345]" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-8 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className={`px-9 py-4 text-sm font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
            isDark
              ? 'bg-[#B87345] text-[#FFFFFF] hover:bg-[#F7F4EE] hover:text-[#141210]'
              : 'bg-[#141210] text-[#F7F4EE] hover:bg-[#B87345]'
          }`}
        >
          {submitting ? 'שולח פנייה...' : 'שליחת בקשה לייעוץ'}
        </button>

        <a
          href={SITE_CONFIG.phoneHref}
          onClick={() => trackNonPiiEvent('phone_click', {pagePath: sourcePageSlug, placement: 'form_inline'})}
          className={`text-sm tabular-nums underline underline-offset-4 transition-colors ${
            isDark ? 'text-[#E8DFD0] hover:text-[#FFFFFF]' : 'text-[#141210] hover:text-[#8F532C]'
          }`}
        >
          או חייגו ישירות: <span dir="ltr">{SITE_CONFIG.phoneDisplay}</span>
        </a>
      </div>
    </form>
  );
}
