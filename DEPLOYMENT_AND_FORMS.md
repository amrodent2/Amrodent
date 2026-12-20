# AmroDent Jerusalem — Export, Forms & Pre-Launch Guide

## 1. Local & Production Commands
- Development server (Express + Vite): `npm run dev`
- Production build (Vite + 29 static SEO HTML files + `sitemap.xml` + `robots.txt` + `404.html` + `_redirects`): `npm run build`
- Type check: `npm run lint`

## 2. Static Hosting (Cloudflare Pages / Netlify)
Upload or connect the repository with:
- Build command: `npm run build`
- Output directory: `dist`

Because `scripts/generate-static-seo.mjs` emits a dedicated HTML file for every one of the 29 routes, crawlers receive unique `<title>`, meta description, canonical URL, OpenGraph, and `<noscript>` Hebrew content without depending on JavaScript.

## 3. Appointment Form Backend & Google Sheets Integration
When running the Node/Express server (`server.ts`), `POST /api/appointments`:
- Validates Israeli phone format, name, and mandatory privacy consent checkbox.
- Includes honeypot anti-spam filtering (`website_url`) and per-IP rate limiting.
- Stores submissions atomically in `./data/appointments.json`.
- If `GOOGLE_SHEETS_WEBHOOK_URL` is configured (HTTPS only), forwards each submission directly to your Google Apps Script / Sheets endpoint.

When deploying strictly as static files on Cloudflare Pages, connect the form endpoint to a Cloudflare Pages Function, Google Apps Script web app, or your CRM webhook URL.

## 4. Analytics & Advertising Tracking (Optional)
Copy `.env.example` and populate only verified IDs:
- `VITE_GA4_ID`
- `VITE_GTM_ID`
- `VITE_GOOGLE_ADS_ID`
- `VITE_GOOGLE_ADS_LEAD_LABEL`
- `VITE_GOOGLE_ADS_PHONE_LABEL`
- `VITE_META_PIXEL_ID`

The AmroDent GTM and GA4 IDs are configured. The published Google tag showed automatic user-provided data collection enabled; turn it off in Google tag settings and GA4 Admin > Data collection, review enhanced measurement and disable form interaction collection, and verify no form fields, query strings with personal information, or health-related data are transmitted. Only after that review, set `VITE_TRACKING_PRIVACY_VERIFIED=true` and rebuild. Until then, third-party tracking is off. Once enabled, the consent banner appears before tag loading, advertising data and personalization consent remain denied, and the Google tag handles automatic page views. Custom event payloads omit patient form fields. Test events in Google Tag Assistant and GA4 DebugView before production launch. Never install trackers in the owner-private CRM.

## 5. Pending Items Before Replacing `amrodent.co.il`
1. Upload the official logo converted from `AMRODENT_German_Colony.pdf` to `public/media/amrodent-logo.svg` (or `.png`).
2. Upload Dr. Amro portraits, real clinic interior photos, and web-compressed `.mp4` videos listed in `public/media/README_MEDIA.md`.
3. Confirm signed consent before setting `patientTestimonialsConsentConfirmed: true` in `src/config/siteConfig.ts`.
4. Verify official clinic profiles (Google Business Profile, B144, Dapi Zahav, Facebook, Instagram, YouTube) and confirm the WhatsApp number before enabling them in `src/config/siteConfig.ts`.
5. Export existing WordPress URLs from Google Search Console and add verified `301` redirects inside `dist/_redirects` before cutover.
6. Have legal counsel review `/privacy` before updating Meta Instant Forms away from the existing reference link.
