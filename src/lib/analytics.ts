import {SITE_CONFIG} from '../config/siteConfig';

export type ConsentState = 'granted' | 'denied' | 'unset';

const CONSENT_STORAGE_KEY = 'amrodent_analytics_consent_v1';
const UTM_STORAGE_KEY = 'amrodent_utm_params_v1';

export interface UtmPayload {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function getConsentState(): ConsentState {
  if (typeof window === 'undefined') return 'unset';
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'granted' || val === 'denied') return val;
  } catch {
    // ignore storage errors
  }
  return 'unset';
}

export function setConsentState(state: 'granted' | 'denied'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
  } catch {
    // ignore storage errors
  }
  if (state === 'granted') {
    if (trackingInitialized && window.gtag && trackingEnabledForOrigin()) {
      window.gtag('consent', 'update', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    }
    initTrackingScriptsIfConfigured();
  } else if (window.gtag) {
    window.gtag('consent', 'update', {analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
  }
}

export function captureUtmParams(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const keys: (keyof UtmPayload)[] = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
    ];
    const found: UtmPayload = {};
    let hasAny = false;
    for (const k of keys) {
      const value = params.get(k);
      if (value && value.length <= 120) {
        found[k] = value;
        hasAny = true;
      }
    }
    if (hasAny) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(found));
    } else if (params.has('gclid') || params.has('fbclid') || keys.some(k => params.has(k))) {
      // Never carry attribution from a previous campaign into an untagged ad click.
      window.sessionStorage.removeItem(UTM_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

export function getStoredUtmParams(): UtmPayload {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    // Older tabs may still hold click IDs. Send only campaign fields to the clinic.
    const {utm_source, utm_medium, utm_campaign, utm_term, utm_content} = parsed;
    return {utm_source, utm_medium, utm_campaign, utm_term, utm_content};
  } catch {
    return {};
  }
}

let trackingInitialized = false;
let aiReferralRecorded = false;
function recordAiReferral(): void {
  if (aiReferralRecorded || !document.referrer || !window.gtag) return;
  try {
    const host = new URL(document.referrer).hostname.toLowerCase();
    const providers: Record<string,string> = {'chatgpt.com':'chatgpt','chat.openai.com':'chatgpt','perplexity.ai':'perplexity','www.perplexity.ai':'perplexity','gemini.google.com':'gemini','copilot.microsoft.com':'copilot','claude.ai':'claude'};
    const provider = providers[host];
    if (!provider) return;
    aiReferralRecorded = true;
    window.gtag('event','ai_referral',{ai_provider:provider, page_location:window.location.origin+'/', page_referrer:'', page_title:'AmroDent'});
  } catch { /* ignore malformed referrers */ }
}

// Prevent private CRM, dev and preview origins from loading clinic trackers.
export function trackingEnabledForOrigin(): boolean {
  return typeof window !== 'undefined' && SITE_CONFIG.tracking.enabled &&
    ['amrodent.co.il', 'www.amrodent.co.il'].includes(window.location.hostname) &&
    !/^\/(crm[^/]*|api|staff)(\/|$)/i.test(window.location.pathname);
}

export function initTrackingScriptsIfConfigured(): void {
  if (typeof window === 'undefined' || trackingInitialized) return;
  if (!trackingEnabledForOrigin() || getConsentState() !== 'granted') return;

  const {ga4Id, gtmId, googleAdsId} = SITE_CONFIG.tracking;
  if (!ga4Id && !gtmId && !googleAdsId) return;

  trackingInitialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag(...args: unknown[]) { window.dataLayer?.push(arguments); };
  window.gtag('consent', 'update', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
  window.gtag('set', 'allow_google_signals', false);
  window.gtag('set', 'allow_ad_personalization_signals', false);
  const usesGtm = Boolean(gtmId && /^GTM-[A-Z0-9]+$/.test(gtmId));

  if (usesGtm) {
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    // Exactly matches the published GTM custom-event trigger for the GA4 destination.
    window.dataLayer.push({event: 'amrodent_analytics_consent'});
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(script);
  }

  const primaryGtagId = ga4Id || googleAdsId;
  if (!usesGtm && primaryGtagId && /^(G|AW)-[A-Z0-9]+$/.test(primaryGtagId)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryGtagId)}`;
    document.head.appendChild(script);

    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(arguments);
    };
    window.gtag('js', new Date());
    if (ga4Id && /^G-[A-Z0-9]+$/.test(ga4Id)) {
      window.gtag('config', ga4Id, {anonymize_ip: true});
    }
    if (googleAdsId && /^AW-[A-Z0-9]+$/.test(googleAdsId)) {
      window.gtag('config', googleAdsId);
    }
  }

  recordAiReferral();
  // The homepage-only Meta pixel has a separate consent boundary.
}

// Strict privacy rule: never transmit names, phone numbers, cities, or medical details to analytics/ads.
export function trackNonPiiEvent(
  eventName: 'page_view' | 'phone_click' | 'whatsapp_click' | 'maps_click' | 'waze_click' | 'appointment_submitted',
  safeContext?: {pagePath?: string; placement?: string}
): void {
  if (!trackingEnabledForOrigin() || getConsentState() !== 'granted') return;

  const payload: Record<string, string> = {};
  if (safeContext?.pagePath) payload.page_path = safeContext.pagePath;
  if (safeContext?.placement) payload.placement = safeContext.placement;

  if (window.gtag) {
    const usesGtm = /^GTM-[A-Z0-9]+$/.test(SITE_CONFIG.tracking.gtmId);
    if (/^G-[A-Z0-9]+$/.test(SITE_CONFIG.tracking.ga4Id)) payload.send_to = SITE_CONFIG.tracking.ga4Id;
    // The GTM-managed Google tag is responsible for automatic page views.
    if (eventName !== 'page_view' || !usesGtm) window.gtag('event', eventName, payload);
    const {googleAdsId, googleAdsLeadLabel, googleAdsPhoneLabel} = SITE_CONFIG.tracking;
    if (eventName === 'appointment_submitted' && googleAdsId && googleAdsLeadLabel) {
      window.gtag('event', 'conversion', {send_to: `${googleAdsId}/${googleAdsLeadLabel}`});
    }
    if (eventName === 'phone_click' && googleAdsId && googleAdsPhoneLabel) {
      window.gtag('event', 'conversion', {send_to: `${googleAdsId}/${googleAdsPhoneLabel}`});
    }
  }

  // Never forward clinic appointment, contact or treatment-page events to Meta.
}
