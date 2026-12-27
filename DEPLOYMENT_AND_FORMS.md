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

Analytics and advertising tracking are disabled in the production code until the clinic explicitly authorizes re-enabling. No GA4/GTM, Meta Pixel or advertising scripts are loaded by default. Do not enable trackers on the owner-private CRM. If a future deployment enables them, obtain explicit medical/privacy approval, retain affirmative consent, keep advertising storage denied, and test the live deployment with Tag Assistant and GA4 DebugView before relying on conversion data.

## 5. Pending Items Before Replacing `amrodent.co.il`
1. Upload the official logo converted from `AMRODENT_German_Colony.pdf` to `public/media/amrodent-logo.svg` (or `.png`).
2. Upload Dr. Amro portraits, real clinic interior photos, and web-compressed `.mp4` videos listed in `public/media/README_MEDIA.md`.
3. Confirm signed consent before setting `patientTestimonialsConsentConfirmed: true` in `src/config/siteConfig.ts`.
4. Verify official clinic profiles (Google Business Profile, B144, Dapi Zahav, Facebook, Instagram, YouTube) and confirm the WhatsApp number before enabling them in `src/config/siteConfig.ts`.
5. Export existing WordPress URLs from Google Search Console and add verified `301` redirects inside `dist/_redirects` before cutover.
6. Have legal counsel review `/privacy` before updating Meta Instant Forms away from the existing reference link.
