import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ConsentBanner} from '../src/components/ConsentBanner.tsx';
import {homepageAttempt, measureHomepage, readMetaPreference, saveMetaPreference} from '../src/lib/metaPageView.ts';
import {captureUtmParams, getStoredUtmParams, initTrackingScriptsIfConfigured, trackNonPiiEvent} from '../src/lib/analytics.ts';

const url = 'https://www.amrodent.co.il/';
const expected = 'https://www.facebook.com/tr?id=1110310128616802&ev=PageView&dl=' + encodeURIComponent(url);
const calls = [];
function storage() {
  const values = new Map();
  return {getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem:key=>values.delete(key)};
}
function browser(t) {
  const win = {
    navigator: {}, location: new URL(url), localStorage: storage(), sessionStorage: storage(),
    fetch: async (...args) => { calls.push(args); },
  };
  win.self = win.top = globalThis.window = win;
  globalThis.document = {visibilityState: 'visible', querySelector: () => null};
  t.after(() => { delete globalThis.window; delete globalThis.document; });
  return win;
}

test('static rendering cannot send events or assume consent', () => {
  assert.equal(renderToStaticMarkup(createElement(ConsentBanner)), '');
  assert.equal(renderToStaticMarkup(createElement(ConsentBanner, {settings: true})), '');
  assert.equal(readMetaPreference(), 'unavailable');
  measureHomepage();
  assert.equal(calls.length, 0);
});

test('separate opt-in, refusal, revocation and browser privacy controls', t => {
  const win = browser(t);
  win.localStorage.setItem('amrodent_analytics_consent_v1', 'granted');
  assert.equal(readMetaPreference(), 'unset');
  measureHomepage();
  win.localStorage.setItem('amrodent_analytics_consent_v1', 'denied');
  assert.equal(readMetaPreference(), 'denied');
  saveMetaPreference('granted');
  assert.equal(saveMetaPreference('denied'), 'denied');
  measureHomepage();
  saveMetaPreference('granted');
  for (const flag of [{globalPrivacyControl: true}, {doNotTrack: '1'}]) {
    win.navigator = flag;
    assert.equal(readMetaPreference(), 'unavailable');
    measureHomepage();
  }
  win.navigator = {};
  win.sessionStorage = {getItem() {throw Error('disabled');}};
  assert.equal(saveMetaPreference('granted'), 'unavailable');
  measureHomepage();
  assert.equal(calls.length, 0);
});

test('no private routes, treatment pages, preview hosts, unknown parameters or duplicate tags', t => {
  const win = browser(t);
  saveMetaPreference('granted');
  for (const target of ['https://preview.invalid/', 'http://www.amrodent.co.il/', 'https://amrodent.co.il/',
    '/privacy', '/crm-full/', '/crm', '/api/crm', '/staff', '/dental-implants-jerusalem', '/contact',
    '/?email=private', '/#appointment-section']) {
    win.location = new URL(target, url);
    measureHomepage();
  }
  win.location = new URL(url);
  win.top = {};
  measureHomepage();
  win.top = win;
  document.visibilityState = 'hidden';
  measureHomepage();
  document.visibilityState = 'visible';
  win.fbq = () => assert.fail('SDK call');
  measureHomepage();
  delete win.fbq;
  document.querySelector = () => ({});
  measureHomepage();
  assert.equal(calls.length, 0);
});

test('one origin-only PageView, with campaign attribution confined to the clinic', async t => {
  const win = browser(t);
  win.location = new URL('?utm_source=ig&utm_medium=paid_social&utm_campaign=example&utm_content=creative&utm_term=set&fbclid=private&gclid=private', url);
  saveMetaPreference('granted');
  captureUtmParams();
  assert.deepEqual(getStoredUtmParams(), {utm_source: 'ig', utm_medium: 'paid_social', utm_campaign: 'example', utm_content: 'creative', utm_term: 'set'});
  initTrackingScriptsIfConfigured();
  for (const event of ['appointment_submitted', 'phone_click', 'whatsapp_click', 'page_view']) {
    trackNonPiiEvent(event, {pagePath: '/sensitive'});
  }
  assert.equal(calls.length, 0);
  measureHomepage();
  measureHomepage();
  assert.equal(calls.length, 1);
  const [dest, opts] = calls[0];
  assert.equal(dest, expected);
  const req = new Request(dest, opts);
  assert.equal(req.method, 'GET');
  // Fetch main fetch step: no-cors combined with any other redirect mode
  // fails before the browser makes an HTTP request.
  assert.equal(req.redirect, 'follow');
  assert.equal(req.credentials, 'omit');
  assert.equal(req.mode, 'no-cors');
  assert.equal(req.referrerPolicy, 'strict-origin');
  assert.equal(req.body, null);
  assert.equal(req.cache, 'no-store');
  assert.equal(win.gtag, undefined);
  await Promise.resolve();
  assert.equal(homepageAttempt(), 'attempted');
  saveMetaPreference('denied');
  assert.equal(homepageAttempt(), null);
  saveMetaPreference('granted');
  assert.equal(homepageAttempt(), null);
  win.location = new URL('?fbclid=other', url);
  captureUtmParams();
  assert.deepEqual(getStoredUtmParams(), {});
});

test('a blocked request is not retried and never counted as delivered', async t => {
  const win = browser(t);
  const isolated = await import('../src/lib/metaPageView.ts?failure-case');
  let attempts = 0;
  win.fetch = async () => { attempts++; throw new Error('network unavailable'); };
  isolated.saveMetaPreference('granted');
  isolated.measureHomepage();
  await Promise.resolve();
  isolated.measureHomepage();
  assert.equal(attempts, 1);
  assert.equal(isolated.homepageAttempt(), 'failed');
  isolated.saveMetaPreference('denied');
  assert.equal(isolated.homepageAttempt(), null);
});
