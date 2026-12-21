import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import {createServer as createViteServer} from 'vite';
import {ALL_PAGES, PAGE_BY_SLUG} from './src/data/allPages';
import {SITE_CONFIG} from './src/config/siteConfig';
import {getRouteOgImagePath, SEO_KEYWORDS_STRING} from './src/config/seoAssets';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const SITE_URL = (process.env.SITE_URL || SITE_CONFIG.siteUrl).replace(/\/+$/, '');

app.set('trust proxy', 1);

// Independent CRM: isolated server-backed route, off until auth and durable storage are configured.
// The existing /staff route and footer button remain unchanged until the new CRM is verified.
const crmRouter = express.Router();
if (process.env.CRM_ENABLED === 'true') {
  try {
    const {installCRM} = await import('./crm/router.mjs');
    installCRM(crmRouter, express);
  } catch {
    // Fail closed (including on Node runtimes without node:sqlite).
    crmRouter.use('/crm', (_req, res) => {
      res.status(503).set({'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow'}).json({error: 'CRM unavailable'});
    });
  }
} else {
  crmRouter.use('/crm', (_req, res) => {
    res.status(503).set({'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow'}).json({error: 'CRM not configured'});
  });
}
app.use(crmRouter);
app.use(express.json({limit: '32kb'}));

// Basic security headers for iframe-compatible preview and production
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple per-IP in-memory rate limiter for appointment form submissions
const rateLimitMap = new Map<string, {count: number; resetAt: number}>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, {count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS});
    return true;
  }
  if (record.count >= RATE_LIMIT_MAX) return false;
  record.count += 1;
  return true;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    // Block loopback, link-local, and private RFC1918 addresses
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const APPOINTMENTS_FILE = path.resolve(DATA_DIR, 'appointments.json');

interface StoredAppointment {
  id: string;
  createdAt: string;
  fullName: string;
  phone: string;
  city: string;
  treatment: string;
  callbackWindow: string;
  consent: boolean;
  sourcePage: string;
  utm: Record<string, string>;
}

function persistAppointmentLocally(entry: StoredAppointment): void {
  if (!APPOINTMENTS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  fs.mkdirSync(DATA_DIR, {recursive: true});
  let existing: StoredAppointment[] = [];
  if (fs.existsSync(APPOINTMENTS_FILE)) {
    const raw = fs.readFileSync(APPOINTMENTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) existing = parsed;
  }
  existing.push(entry);
  const tmpPath = `${APPOINTMENTS_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(existing, null, 2), 'utf8');
  fs.renameSync(tmpPath, APPOINTMENTS_FILE);
}

// Staff access redirects to the independently authenticated CRM; no patient data is served here.
app.get('/staff', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.redirect(302, 'https://amrodent-crm-leads.spiffymile1024.chatgpt.site/');
});

app.get('/api/health', (_req, res) => {
  res.json({ok: true, service: 'amrodent-web'});
});

app.post('/api/appointments', async (req, res) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({
      ok: false,
      error: 'נשלחו יותר מדי פניות בזמן קצר. אנא נסו שוב מאוחר יותר או חייגו 02-6510251.',
    });
    return;
  }

  const body = req.body;
  if (!body || typeof body !== 'object') {
    res.status(400).json({ok: false, error: 'נתוני טופס לא תקינים.'});
    return;
  }

  // Honeypot spam trap — silently return accepted without storing
  if (typeof body.website_url === 'string' && body.website_url.trim().length > 0) {
    res.json({ok: true, referenceId: 'ignored', deliveryMode: 'filtered'});
    return;
  }

  const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 32) : '';
  const city = typeof body.city === 'string' ? body.city.trim().slice(0, 80) : 'ירושלים';
  const treatment = typeof body.treatment === 'string' ? body.treatment.trim().slice(0, 140) : '';
  const callbackWindow = typeof body.callbackWindow === 'string' ? body.callbackWindow.trim().slice(0, 80) : '';
  const sourcePage = typeof body.sourcePage === 'string' ? body.sourcePage.trim().slice(0, 120) : '/';
  const consent = body.consent === true;

  const cleanPhone = phone.replace(/[\s\-()]/g, '');
  if (fullName.length < 2) {
    res.status(400).json({ok: false, error: 'אנא הזינו שם מלא.'});
    return;
  }
  if (!/^(\+972|0)[2-9]\d{7,8}$/.test(cleanPhone)) {
    res.status(400).json({ok: false, error: 'אנא הזינו מספר טלפון ישראלי תקין.'});
    return;
  }
  if (!consent) {
    res.status(400).json({ok: false, error: 'נדרש אישור הסכמה ליצירת קשר ומדיניות הפרטיות.'});
    return;
  }

  const safeUtm: Record<string, string> = {};
  if (body.utm && typeof body.utm === 'object') {
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']) {
      const val = (body.utm as Record<string, unknown>)[k];
      if (typeof val === 'string' && val.length <= 120) {
        safeUtm[k] = val;
      }
    }
  }

  const referenceId = `AMD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const entry: StoredAppointment = {
    id: referenceId,
    createdAt: new Date().toISOString(),
    fullName,
    phone,
    city,
    treatment,
    callbackWindow,
    consent: true,
    sourcePage,
    utm: safeUtm,
  };

  let deliveredViaWebhook = false;
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
  if (webhookUrl) {
    if (!isSafeWebhookUrl(webhookUrl)) {
      res.status(500).json({
        ok: false,
        error: 'תצורת החיבור למערכת הפניות אינה תקינה. אנא התקשרו 02-6510251.',
      });
      return;
    }
    try {
      const whRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(entry),
      });
      if (!whRes.ok) {
        throw new Error(`Webhook returned ${whRes.status}`);
      }
      deliveredViaWebhook = true;
    } catch {
      res.status(502).json({
        ok: false,
        error: 'לא הצלחנו להעביר את הפנייה למערכת המרפאה כרגע. אנא התקשרו ישירות 02-6510251.',
      });
      return;
    }
  }

  try {
    persistAppointmentLocally(entry);
  } catch {
    if (!deliveredViaWebhook) {
      res.status(500).json({
        ok: false,
        error: 'אירעה שגיאה בשמירת הפנייה. אנא חייגו 02-6510251.',
      });
      return;
    }
  }

  res.json({
    ok: true,
    referenceId,
    deliveryMode: deliveredViaWebhook ? 'google_sheets_webhook' : 'server_local_store',
  });
});

// Dynamic sitemap.xml with Google Image Sitemap extension
app.get('/sitemap.xml', (_req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const urls = ALL_PAGES.map((p) => {
    const imgUrl = `${SITE_URL}${getRouteOgImagePath(p.slug)}`;
    return `  <url>
    <loc>${escapeHtml(`${SITE_URL}${p.slug === '/' ? '/' : p.slug}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.slug === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${p.priority.toFixed(2)}</priority>
    <image:image>
      <image:loc>${escapeHtml(imgUrl)}</image:loc>
      <image:title>${escapeHtml(p.h1)}</image:title>
    </image:image>
  </url>`;
  }).join('\n');

  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>`);
});

// Dynamic robots.txt
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *
Allow: /
Disallow: /api/\nDisallow: /staff
Disallow: /export
Sitemap: ${SITE_URL}/sitemap.xml
`);
});

// Split production static website ZIPs (all under 26 MB for Cloud Run compatibility)
const EXPORTS_DIR = path.resolve(process.cwd(), 'exports');
const EXPORT_PACKAGES = [
  {
    file: 'amrodent-1-site.zip',
    title: 'الجزء 1 — ملفات الموقع الأساسية',
    desc: 'جميع الصفحات الـ 30، التصميم، الصور، شعارات التأمين، sitemap.xml، وملف .htaccess',
  },
  {
    file: 'amrodent-2-pdfs.zip',
    title: 'الجزء 2 — أدلة المرضى الرسمية (PDF)',
    desc: 'الملفات الـ 7 الخاصة بالتعليمات الطبية للمرضى (assets/aistudio)',
  },
  {
    file: 'amrodent-3-videos-a.zip',
    title: 'الجزء 3 — فيديو العيادة (مع الصوت)',
    desc: 'فيديو العيادة التعريفي بالصوت والترجمة العبرية (clinic-promo-secondary)',
  },
  {
    file: 'amrodent-4-videos-b.zip',
    title: 'الجزء 4 — الفيديوهات (ب)',
    desc: 'مقابلات د. سعدالله عمرو (dr-amro-interview)',
  },
  {
    file: 'amrodent-5-videos-c.zip',
    title: 'الجزء 5 — الفيديوهات (ج)',
    desc: 'فيديو زراعة الأسنان وشهادة مريض (dental-implants & testimonial)',
  },
] as const;

const EXPORT_FILE_SET = new Set<string>(EXPORT_PACKAGES.map((p) => p.file));

app.get('/api/export/:file', (req, res) => {
  const requested = path.basename(req.params.file || '');
  if (!EXPORT_FILE_SET.has(requested)) {
    res.status(404).type('text/plain; charset=utf-8').send('File not found.');
    return;
  }
  const zipPath = path.resolve(EXPORTS_DIR, requested);
  if (!zipPath.startsWith(EXPORTS_DIR + path.sep) || !fs.existsSync(zipPath)) {
    res.status(404).type('text/plain; charset=utf-8').send('Website archive not found.');
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/zip');
  res.download(zipPath, requested);
});

app.get('/export', (_req, res) => {
  const rows = EXPORT_PACKAGES.map((pkg, idx) => {
    const zipPath = path.resolve(EXPORTS_DIR, pkg.file);
    let sizeLabel = 'غير متوفر';
    let available = false;
    if (zipPath.startsWith(EXPORTS_DIR + path.sep) && fs.existsSync(zipPath)) {
      const mb = fs.statSync(zipPath).size / (1024 * 1024);
      sizeLabel = `${mb.toFixed(1)} MB`;
      available = true;
    }
    return `
      <div class="card">
        <div class="card-info">
          <div class="num">${idx + 1}</div>
          <div>
            <h2>${escapeHtml(pkg.title)}</h2>
            <p>${escapeHtml(pkg.desc)}</p>
            <span class="meta">${escapeHtml(pkg.file)} · ${escapeHtml(sizeLabel)}</span>
          </div>
        </div>
        ${
          available
            ? `<a class="btn" href="/api/export/${encodeURIComponent(pkg.file)}" download="${escapeHtml(pkg.file)}">تحميل (${escapeHtml(sizeLabel)})</a>`
            : `<span class="btn disabled">غير متوفر</span>`
        }
      </div>`;
  }).join('\n');

  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  res.type('text/html; charset=utf-8').send(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>تحميل ملفات موقع AmroDent</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px 16px 48px;
      background: #F3EDE3;
      color: #242321;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Tahoma, Arial, sans-serif;
      line-height: 1.6;
    }
    .wrap { max-width: 760px; margin: 0 auto; }
    header {
      border-bottom: 1px solid #D9BD91;
      padding-bottom: 18px;
      margin-bottom: 24px;
    }
    h1 { margin: 0 0 6px; font-size: 1.55rem; color: #242321; }
    .sub { margin: 0; color: #5C5349; font-size: 0.96rem; }
    .note {
      background: #FFFDF9;
      border: 1px solid #D9BD91;
      border-right: 4px solid #B47848;
      border-radius: 12px;
      padding: 14px 18px;
      margin-bottom: 22px;
      font-size: 0.94rem;
    }
    .note strong { color: #8A5831; }
    .list { display: flex; flex-direction: column; gap: 12px; }
    .card {
      background: #FFFFFF;
      border: 1px solid #E5DAC9;
      border-radius: 14px;
      padding: 16px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .card-info { display: flex; align-items: flex-start; gap: 14px; flex: 1; min-width: 240px; }
    .num {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: #F3EDE3;
      color: #8A5831;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    h2 { margin: 0 0 2px; font-size: 1.02rem; }
    .card p { margin: 0 0 4px; color: #5C5349; font-size: 0.88rem; }
    .meta { color: #8A7E70; font-size: 0.8rem; direction: ltr; display: inline-block; }
    .btn {
      background: #B47848;
      color: #FFFFFF;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      padding: 10px 18px;
      border-radius: 10px;
      white-space: nowrap;
      transition: background 0.15s ease;
    }
    .btn:hover { background: #966035; }
    .btn.disabled { background: #C8BFB3; cursor: not-allowed; }
    footer {
      margin-top: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 0.86rem;
      color: #6B6155;
    }
    footer a { color: #8A5831; text-decoration: none; font-weight: 600; }
    footer a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>تحميل ملفات موقع AmroDent الجاهزة للرفع</h1>
      <p class="sub">تم تقسيم الموقع إلى 5 ملفات صغيرة (كل ملف أقل من 26 MB) لضمان تحميل سريع وموثوق دون انقطاع.</p>
    </header>
    <div class="note">
      <strong>طريقة الرفع على الدومين (amrodent.co.il):</strong>
      قم بتحميل الأجزاء الـ 5 كلها، ثم فك ضغطها جميعاً داخل نفس مجلد الموقع الرئيسي (<strong>public_html</strong>) — الملفات ستندمج تلقائياً في أماكنها الصحيحة.
    </div>
    <div class="list">
      ${rows}
    </div>
    <footer>
      <span>هذه الصفحة مخفية عن الزوار ومحركات البحث.</span>
      <a href="/">← العودة إلى معاينة الموقع</a>
    </footer>
  </div>
</body>
</html>`);
});

function injectRouteSeo(html: string, reqPath: string): {html: string; status: number} {
  const cleanPath = reqPath === '/' ? '/' : reqPath.replace(/\/+$/, '');
  const page = PAGE_BY_SLUG[cleanPath];
  const isNotFound = !page;

  if (isNotFound) {
    return {
      status: 404,
      html: html
        .replace(/<title>[\s\S]*?<\/title>/, `<title>הדף לא נמצא (404) | AmroDent ירושלים</title>`)
        .replace(
          /<meta\s+name="robots"[^>]*>/,
          `<meta name="robots" content="noindex, follow" />`
        )
        .replace(
          /<meta\s+name="description"[\s\S]*?\/>/,
          `<meta name="description" content="העמוד שחיפשתם אינו זמין. חזרו לדף הבית של מרפאת AmroDent במושבה הגרמנית בירושלים." />`
        ),
    };
  }

  const canonical = `${SITE_URL}${page.slug === '/' ? '/' : page.slug}`;
  const ogImg = `${SITE_URL}${getRouteOgImagePath(page.slug)}`;
  const ogAlt = `${page.h1} — מרפאת השיניים AmroDent במושבה הגרמנית, ירושלים`;
  const noscriptBody = `
    <noscript>
      <main dir="rtl" lang="he" style="max-width:800px;margin:2rem auto;padding:1rem;font-family:sans-serif;line-height:1.7">
        <h1>${escapeHtml(page.h1)}</h1>
        <p>${escapeHtml(page.lead)}</p>
        ${page.overviewParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
        <p>כתובת: ${escapeHtml(SITE_CONFIG.addressHe)} · טלפון: ${escapeHtml(SITE_CONFIG.phoneDisplay)} · ${escapeHtml(SITE_CONFIG.parkingHe)}</p>
      </main>
    </noscript>`;

  const baseForRoute =
    getRouteOgImagePath(page.slug) === '/media/images/clinic-12.jpg'
      ? html
      : html
          .replace(/\s*<meta\s+property="og:image:width"[^>]*>/g, '')
          .replace(/\s*<meta\s+property="og:image:height"[^>]*>/g, '');

  const updated = baseForRoute
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(page.metaDescription)}" />`
    )
    .replace(
      /<meta\s+name="keywords"[\s\S]*?\/>/,
      `<meta name="keywords" content="${escapeHtml(SEO_KEYWORDS_STRING)}" />`
    )
    .replace(
      /<link\s+rel="canonical"[^>]*>/,
      `<link rel="canonical" href="${escapeHtml(canonical)}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="he-IL"[^>]*>/,
      `<link rel="alternate" hreflang="he-IL" href="${escapeHtml(canonical)}" />`
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"[^>]*>/,
      `<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonical)}" />`
    )
    .replace(
      /<meta\s+property="og:title"[^>]*>/,
      `<meta property="og:title" content="${escapeHtml(page.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeHtml(page.metaDescription)}" />`
    )
    .replace(
      /<meta\s+property="og:url"[^>]*>/,
      `<meta property="og:url" content="${escapeHtml(canonical)}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${escapeHtml(ogImg)}" />`
    )
    .replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image:alt" content="${escapeHtml(ogAlt)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[^>]*>/,
      `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/,
      `<meta name="twitter:description" content="${escapeHtml(page.metaDescription)}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${escapeHtml(ogImg)}" />`
    )
    .replace(
      /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image:alt" content="${escapeHtml(ogAlt)}" />`
    )
    .replace('<div id="root"></div>', `<div id="root"></div>${noscriptBody}`);

  return {status: 200, html: updated};
}

async function startServer() {
  const publicDir = path.resolve(process.cwd(), 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  if (!isProduction) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl.split('?')[0];
        if (url.includes('.') && !url.endsWith('.html')) {
          next();
          return;
        }
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const result = injectRouteSeo(template, url);
        res.status(result.status).set({'Content-Type': 'text/html; charset=utf-8'}).end(result.html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, {extensions: ['html']}));

    app.use('*', (req, res) => {
      const url = req.originalUrl.split('?')[0];
      const baseIndex = path.resolve(distDir, 'index.html');
      const notFoundPath = path.resolve(distDir, '404.html');
      if (!fs.existsSync(baseIndex)) {
        res.status(500).send('Build output not found. Run npm run build.');
        return;
      }
      const cleanPath = url === '/' ? '/' : url.replace(/\/+$/, '');
      if (!PAGE_BY_SLUG[cleanPath] && fs.existsSync(notFoundPath)) {
        res.status(404).set({'Content-Type': 'text/html; charset=utf-8'}).sendFile(notFoundPath);
        return;
      }
      const template = fs.readFileSync(baseIndex, 'utf8');
      const result = injectRouteSeo(template, url);
      res.status(result.status).set({'Content-Type': 'text/html; charset=utf-8'}).end(result.html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AmroDent server listening on http://localhost:${PORT}`);
  });
}

startServer();
