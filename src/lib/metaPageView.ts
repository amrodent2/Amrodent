import {SITE_CONFIG} from '../config/siteConfig';

const KEY = 'amrodent_meta_homepage_v2';
const RESULT = 'amrodent_meta_homepage_attempt_v2';
const ORIGIN = 'https://www.amrodent.co.il';
const datasets = [...new Set([SITE_CONFIG.tracking.metaPixelId, SITE_CONFIG.tracking.additionalHomepagePixelId])];
type Choice = 'granted' | 'denied';
export type Preference = Choice | 'unset' | 'unavailable';
let requested = false;

function allowedBrowser(): boolean {
  if (typeof window === 'undefined' || window.self !== window.top ||
      window.location.origin !== ORIGIN || datasets.length !== 2 ||
      !datasets.every(id => /^[1-9]\d{5,23}$/.test(id))) return false;
  const nav = window.navigator as Navigator & {globalPrivacyControl?: boolean};
  return nav.globalPrivacyControl !== true && nav.doNotTrack !== '1';
}

export function readMetaPreference(): Preference {
  if (!allowedBrowser()) return 'unavailable';
  try {
    const saved = window.sessionStorage.getItem(KEY);
    if (saved === 'granted' || saved === 'denied') return saved;
    // Preserve refusals. Ask again before sharing with two datasets.
    return window.sessionStorage.getItem('amrodent_meta_homepage_v1') === 'denied' ||
      window.localStorage.getItem('amrodent_analytics_consent_v1') === 'denied'
      ? 'denied' : 'unset';
  } catch {
    return 'unavailable';
  }
}

export function saveMetaPreference(value: Choice): Preference {
  if (!allowedBrowser()) return 'unavailable';
  try {
    window.sessionStorage.setItem(KEY, value);
    if (value === 'denied') window.sessionStorage.removeItem(RESULT);
    return readMetaPreference();
  } catch {
    return 'unavailable';
  }
}

// A no-cors response cannot confirm acceptance or processing by the platform.
// Store only a tab-scoped delivery hint, never a URL, identity or timestamp.
type Attempt = 'attempted' | 'failed' | 'pending';
export function homepageAttempt(): Attempt | null {
  if (readMetaPreference() !== 'granted') return null;
  try {
    const result = window.sessionStorage.getItem(RESULT);
    return result === 'attempted' || result === 'failed' || result === 'pending' ? result : null;
  } catch { return null; }
}

function remember(result: Attempt) {
  if (readMetaPreference() !== 'granted') return;
  try { window.sessionStorage.setItem(RESULT, result); } catch { /* optional */ }
}

// Only a generic PageView. Never load a third-party SDK into the clinic SPA,
// where it could read form inputs, clinical pages or subsequent navigation.
export function measureHomepage(): void {
  if (requested || readMetaPreference() !== 'granted' ||
      window.location.pathname !== '/' || window.location.hash ||
      document.visibilityState !== 'visible' ||
      'fbq' in window || document.querySelector('script[src*="connect.facebook.net"]') ||
      document.querySelector('img[src*="facebook.com/tr"]')) return;
  // Landing tags may be present in an ad URL, but are never forwarded to Meta.
  const keys = new URLSearchParams(window.location.search).keys();
  for (const key of keys) {
    if (!/^(utm_(source|medium|campaign|content|term|id)|fbclid|gclid)$/.test(key)) return;
  }
  requested = true;
  // GET the lightweight pixel with cookies disabled. Only the site's origin
  // is sent as referrer so Meta can enforce its domain restrictions.
  // Supply a stable document URL for domain matching. Never read location.href
  // or document.referrer here, even for a tagged landing page.
  remember('pending');
  void Promise.all(datasets.map(async id => {
    const pixel = 'https://www.facebook.com/tr?id=' + id +
      '&ev=PageView&dl=' + encodeURIComponent(ORIGIN + '/');
    await window.fetch(pixel, {
      method: 'GET', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'strict-origin',
      cache: 'no-store', keepalive: true, redirect: 'follow',
    });
  })).then(() => remember('attempted'), () => remember('failed'));
}
