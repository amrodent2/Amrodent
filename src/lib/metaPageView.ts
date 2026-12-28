import {SITE_CONFIG} from '../config/siteConfig';

const KEY = 'amrodent_meta_homepage_v1';
const ORIGIN = 'https://www.amrodent.co.il';
type Choice = 'granted' | 'denied';
export type Preference = Choice | 'unset' | 'unavailable';
let requested = false;

function allowedBrowser(): boolean {
  if (typeof window === 'undefined' || window.self !== window.top ||
      window.location.origin !== ORIGIN || !SITE_CONFIG.tracking.metaPixelId) return false;
  const nav = window.navigator as Navigator & {globalPrivacyControl?: boolean};
  return nav.globalPrivacyControl !== true && nav.doNotTrack !== '1';
}

export function readMetaPreference(): Preference {
  if (!allowedBrowser()) return 'unavailable';
  try {
    const saved = window.sessionStorage.getItem(KEY);
    if (saved === 'granted' || saved === 'denied') return saved;
    // An older analytics opt-in does not cover Meta. Respect existing refusals.
    return window.localStorage.getItem('amrodent_analytics_consent_v1') === 'denied'
      ? 'denied' : 'unset';
  } catch {
    return 'unavailable';
  }
}

export function saveMetaPreference(value: Choice): Preference {
  if (!allowedBrowser()) return 'unavailable';
  try {
    window.sessionStorage.setItem(KEY, value);
    return readMetaPreference();
  } catch {
    return 'unavailable';
  }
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
  const pixel = 'https://www.facebook.com/tr?id=' + SITE_CONFIG.tracking.metaPixelId + '&ev=PageView';
  void window.fetch(pixel, {
    method: 'GET', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'strict-origin',
    cache: 'no-store', keepalive: true,
  }).catch(() => { /* Ad blockers and network failures must not affect booking. */ });
}
