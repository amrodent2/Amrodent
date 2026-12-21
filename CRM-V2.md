# AmroDent CRM v2 — staged Vercel migration

This branch leaves the live Google Apps Script CRM untouched. Preview refuses live data; production requires explicit OAuth setup and verification. All source and follow-up data remains in the existing two private Google Sheets. OAuth server scopes are openid email and spreadsheets; allow only verified owner email. The separate storage sheet is the only write destination. Never add sample or real contact data to the repo.

## Deployment gate
- Provision Google OAuth web client with callback https://www.amrodent.co.il/api/crm?action=callback, enable Google Sheets API, restrict intended user. Store CRM_GOOGLE_CLIENT_ID, CRM_GOOGLE_CLIENT_SECRET, CRM_SESSION_SECRET, CRM_SOURCE_SHEET, CRM_STORAGE_SHEET as Vercel production environment variables only. Existing storage Updates tab remains intact.
- Verify denied anonymous API reads/writes; test OAuth owner account, exact lead count, status/notes preservation, duplicate handling and save using an authorized test record only; compare against current private CRM before merging production.
- PWA: in Safari use Share > Add to Home Screen, home-screen installation only; service worker network-only, no patient data cached. Native SwiftUI application requires separate iOS OAuth client, signed Apple Developer build/TestFlight and backend native-auth work. No automatic WhatsApp delivery is enabled. Catalog and reminders are manual templates.
