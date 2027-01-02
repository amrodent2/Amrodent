import {guideSchema, videoGuides, videoFiles} from "../src/data/videoGuides";
import {languageUrls} from '../src/data/languages';
import {publishEnglish, langTags, EN_DATE} from './publish-english.mjs';
import {pageEvidence, guideList, modifiedOn} from '../src/data/patientGuides';
import sharp from 'sharp';
import {treatmentCatalog, treatmentEntity, clinicDirectoryProfiles} from '../src/data/allPages';
import fs from 'fs';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import App from '../src/App.tsx';
import path from 'path';
import {ALL_PAGES} from '../src/data/allPages';
import {SITE_CONFIG} from '../src/config/siteConfig';
import {CLINIC_VIDEOS} from '../src/config/mediaManifest';
import {JERUSALEM_AREAS, getRouteOgImagePath} from '../src/config/seoAssets';

const distDir = path.resolve(process.cwd(), 'dist');
const baseHtmlPath = path.resolve(distDir, 'index.html');

if (!fs.existsSync(baseHtmlPath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const SITE_URL = SITE_CONFIG.siteUrl.replace(/\/+$/, '');

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
for (const pkg of ['@fontsource-variable/heebo','@fontsource-variable/frank-ruhl-libre','@fontsource-variable/cinzel','@fontsource/gveret-levin']) {
  fs.copyFileSync(path.join('node_modules',pkg,'LICENSE'),path.join(distDir,'assets',path.basename(pkg)+'-LICENSE.txt'));
}
// Avoid a render-blocking CSS round trip on every landing page, in both languages.
let fontStyles = '';
const homeHtml = baseHtml.replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi, tag => {
  const file = tag.match(/\bhref="\/assets\/([\w.-]+\.css)"/)?.[1];
  if (!file) return tag;
  const css = fs.readFileSync(path.join(distDir, 'assets', file), 'utf8');
  if (!css || css.length > 180000 || /<\/style|@import|url\(\s*['"]?(?!['"/])(?!(?:data:|https?:|#))/i.test(css)) return tag;
  // Serve the Hebrew and Latin subsets locally. Keep fonts out of the first paint.
  const styles = css.replace(/@font-face\s*\{[^{}]*\}/gi, rule => {
    if (!/font-family:\s*['"]?(?:Heebo Variable|Cinzel Variable|Frank Ruhl Libre Variable|Gveret Levin)/i.test(rule)) return rule;
    if (/-(?:hebrew|latin)-(?:wght|400)-normal-/.test(rule)) {
      fontStyles += rule.replace(/font-display:\s*swap/g, 'font-display:optional');
    }
    return '';
  });
  return '<style data-site-css>' + styles + '</style>';
});

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const verifiedSameAs = SITE_CONFIG.profiles
  .filter((p) => p.verified && p.key !== 'waze' && p.url)
  .map((p) => p.url);

function buildStaticJsonLd(page, canonical, ogImg) {
  const graph = [
    {
      '@type': ['Dentist', 'MedicalBusiness', 'LocalBusiness'],
      '@id': `${SITE_URL}/#clinic`,
      name: `${SITE_CONFIG.brandEn} — ${SITE_CONFIG.brandHe}`,
      alternateName: ['AmroDent Jerusalem', 'עמרודנט ירושלים', 'מרפאת ד״ר סעדאללה עמרו'],
      description:
        'מרפאת השיניים של ד״ר סעדאללה עמרו במושבה הגרמנית בירושלים. במרפאה מתכננים השתלות ושיקום הפה ומבצעים גם יישור שיניים שקוף, טיפולי שורש ועקירות שיני בינה.',
      paymentAccepted: 'ביטוחי שיניים בהסדר: מנורה מבטחים, הראל, הפניקס (בכפוף לתנאי הפוליסה)',
      knowsAbout: ['השתלות שיניים', 'שיקום הפה', 'כירורגיית שיניים', 'יישור שיניים שקוף', 'רפואת שיניים דיגיטלית'],
      url: SITE_URL,
      logo: `${SITE_URL}/media/brand/amrodent-logo-official.png`,
      image: [
        `${SITE_URL}/media/images/clinic-12.jpg`,
        `${SITE_URL}/media/images/clinic-4.jpg`,
        `${SITE_URL}/media/images/dr-amro-portrait-2.jpg`,
      ],
      telephone: '+972-2-6510251',
      medicalSpecialty: 'https://schema.org/Dentistry',
      isAcceptingNewPatients: true,
      knowsLanguage: ['he', 'ar', 'en'],
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'עמק רפאים 43, כניסה ב׳, קומה 2',
        addressLocality: 'ירושלים',
        addressRegion: 'מחוז ירושלים',
        addressCountry: 'IL',
          postalCode: '9314104',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 31.7632,
        longitude: 35.2191,
      },
      areaServed: JERUSALEM_AREAS.map((area) => ({
        '@type': area === 'ירושלים' ? 'City' : 'AdministrativeArea',
        name: area,
      })),
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+972-2-6510251',
          contactType: 'appointments',
          areaServed: 'IL',
          availableLanguage: ['Hebrew', 'Arabic', 'English'],
        },
        {
          '@type': 'ContactPoint',
          telephone: '+972-52-8932004',
          contactType: 'customer service',
          areaServed: 'IL',
          availableLanguage: ['Hebrew', 'Arabic', 'English'],
        },
      ],
      hasMap: SITE_CONFIG.googleMapsUrl,
        mainEntityOfPage: {'@id': `${SITE_URL}/#webpage`},
      sameAs: [...new Set([...verifiedSameAs, ...clinicDirectoryProfiles])],
      amenityFeature: [
        {
          '@type': 'LocationFeatureSpecification',
          name: SITE_CONFIG.parkingHe,
          value: true,
        },
      ],
      openingHoursSpecification: [{
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday', 'Monday', 'Wednesday', 'Thursday'].map(day => 'https://schema.org/' + day),
          opens: '09:00',
          closes: '17:00',
        }],
        hasOfferCatalog: treatmentCatalog(SITE_URL),
        founder: {
        '@type': 'Person',
        '@id': `${SITE_URL}/#dr-amro`,
        name: SITE_CONFIG.doctorNameHe,
        alternateName: SITE_CONFIG.doctorNameEn,
        jobTitle: SITE_CONFIG.doctorRoleHe,
          identifier: {'@type': 'PropertyValue', propertyID: 'Israeli dental license', value: '2138775'},
          hasCredential: [
            {'@type': 'EducationalOccupationalCredential', credentialCategory: 'license', name: 'רישיון רופא שיניים 2138775', url: 'https://registries.health.gov.il/Practitioners/1'},
            {'@type': 'EducationalOccupationalCredential', credentialCategory: 'professional profile', name: 'פרופיל ד״ר סעדאללה עמרו בהסתדרות לרפואת שיניים בישראל', url: 'https://www.ida.org.il/doctor/3732/single-doctor/'},
          ],
          sameAs: ['https://www.ida.org.il/doctor/3732/single-doctor/'],
          url: `${SITE_URL}/about-dr-amro`,
          knowsAbout: ['רופא שיניים', 'רפואת שיניים', 'השתלות שיניים', 'שיקום הפה', 'כירורגיה דנטלית'],
          knowsLanguage: ['he', 'ar', 'en'],
        image: `${SITE_URL}/media/images/dr-amro-portrait-2.jpg`,
        alumniOf: {'@type': 'CollegeOrUniversity', name: 'October 6 University'},
        worksFor: {'@id': `${SITE_URL}/#clinic`},
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: `${SITE_CONFIG.brandEn} — ${SITE_CONFIG.brandHe}`,
      inLanguage: ['he-IL', 'en'],
      publisher: {'@id': `${SITE_URL}/#clinic`},
    },
    {
      '@type': page.schemaType === 'FAQPage' ? 'WebPage' : page.schemaType,
      ...pageEvidence(page.slug),
      ...(page.slug === '/articles' ? {mainEntity:guideList(SITE_URL)} : {}),
      hasPart:page.faqs.length ? {'@id':SITE_URL+page.slug+'#faq'} : undefined,
      publisher:{'@id':SITE_URL+'/#clinic'},
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: page.h1,
      description: page.metaDescription,
      inLanguage: 'he-IL',
      isPartOf: {'@id': `${SITE_URL}/#website`},
      about: {'@id': `${SITE_URL}/#${page.slug === '/about-dr-amro' ? 'dr-amro' : 'clinic'}`},
        ...(['/','/about-dr-amro'].includes(page.slug) ? {mainEntity: {'@id': `${SITE_URL}/#${page.slug === '/' ? 'clinic' : 'dr-amro'}`}} : {}),
      ...treatmentEntity(SITE_URL, page),
        primaryImageOfPage: {
        '@type': 'ImageObject',
        url: ogImg,
      },
    },
  ];

  if (['implant', 'treatment'].includes(page.category) || ["/dental-implants-jerusalem","/same-day-implants","/full-mouth-rehabilitation-jerusalem","/all-on-4","/all-on-6","/single-tooth-implant","/bone-grafting","/open-sinus-lift","/closed-sinus-lift","/implants-low-bone","/deep-sedation","/dental-anxiety","/digital-dentistry","/computer-guided-implants","/zirconia-crowns","/dental-veneers","/clear-aligners","/root-canal-treatment","/wisdom-tooth-extraction","/emergency-dentist-jerusalem"].includes(page.slug)) {
    graph.push({'@type': 'Service', '@id': `${SITE_URL}${page.slug}#service`, name: page.h1, serviceType: page.navLabel, mainEntityOfPage: {'@id': `${canonical}#webpage`}, description: page.metaDescription, url: `${SITE_URL}${page.slug}`, provider: {'@id': `${SITE_URL}/#clinic`}, areaServed: {'@type': 'City', name: 'ירושלים'}});
  }

  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'דף הבית',
      item: `${SITE_URL}/`,
    },
  ];
  if (page.slug !== '/') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: page.navLabel,
      item: canonical,
    });
  }
  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  });

  graph.push(...guideSchema(page.slug, SITE_URL, canonical));
  if (page.slug === '/' || page.videoKey) {
    const videoList = page.slug !== '/' && page.videoKey ? [CLINIC_VIDEOS[page.videoKey]] : [
      CLINIC_VIDEOS.clinicPromo,
      CLINIC_VIDEOS.drAmroInterview,
      CLINIC_VIDEOS.dentalImplants,
      CLINIC_VIDEOS.testimonialOfir,
    ];
    for (const vid of videoList) {
      graph.push({
        '@type': 'VideoObject',
        isPartOf: {'@id': SITE_URL+page.slug+'#webpage'},
        '@id': `${SITE_URL}${vid.localSrc}#video`,
        about: {'@id': `${SITE_URL}/#clinic`},
        name: vid.titleHe,
        description: vid.descriptionHe,
        thumbnailUrl: [`${SITE_URL}${vid.posterSrc}`],
        contentUrl: `${SITE_URL}${vid.localSrc}`,
        // First successful site deployment with these four video paths (fc2c360).
        uploadDate: vid.uploadDate || '2026-12-21T06:55:50Z',
        duration: vid.durationSec ? `PT${vid.durationSec}S` : undefined,
        inLanguage: 'he-IL',
        publisher: {'@id': `${SITE_URL}/#clinic`},
      });
    }
  }

  if (page.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
          '@id': `${canonical}#faq`,
          isPartOf: {'@id': `${canonical}#webpage`},
      mainEntity: page.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  }).replace(/</g, '\\u003c');
}

for (const page of ALL_PAGES) {
  const canonical = `${SITE_URL}${page.slug === '/' ? '/' : page.slug}`;
  const ogPath = getRouteOgImagePath(page.slug);
  const ogImg = `${SITE_URL}${ogPath}`;
  const ogAlt = `${page.h1} — מרפאת השיניים AmroDent במושבה הגרמנית, ירושלים`;
  const jsonLdScript = `<script id="amrodent-json-ld" type="application/ld+json">${buildStaticJsonLd(page, canonical, ogImg)}</script>`;

  const cleanedBase = homeHtml
    .replace(/\s*<script id="amrodent-json-ld"[^>]*>[\s\S]*?<\/script>/g, '')
    ;

  const html = (ogPath === '/media/images/clinic-12.jpg'
    ? cleanedBase
    : cleanedBase
        .replace(/\s*<meta\s+property="og:image:width"[^>]*>/g, '')
        .replace(/\s*<meta\s+property="og:image:height"[^>]*>/g, '')
  )
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(page.metaDescription)}" />`)
    .replace(/<link\s+rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(canonical)}" />`)
    .replace(/<meta\s+property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(page.title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${esc(page.metaDescription)}" />`)
    .replace(/<meta\s+property="og:url"[^>]*>/, `<meta property="og:url" content="${esc(canonical)}" />`)
    .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/, `<meta property="og:image" content="${esc(ogImg)}" />`)
    .replace(/<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/, `<meta property="og:image:alt" content="${esc(ogAlt)}" />`)
    .replace(/<meta\s+name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(page.title)}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${esc(page.metaDescription)}" />`)
    .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:image" content="${esc(ogImg)}" />`)
    .replace(/<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:image:alt" content="${esc(ogAlt)}" />`)
    .replace('</head>', `  ${langTags(page.slug)}\n  ${jsonLdScript}\n  </head>`)
    .replace('<div id="root"></div>', () => {
      const markup = renderToString(createElement(App, {initialPath: page.slug}));
      if (!/<h1[\s>]/i.test(markup) || !/<h2[\s>]/i.test(markup) || !/<a\s[^>]*href="\//i.test(markup)) {
        throw new Error('Missing semantic page content: ' + page.slug);
      }
      return '<div id="root">' + markup + '</div>';
    });

  if (page.slug === '/') {
    fs.writeFileSync(path.resolve(distDir, 'index.html'), html, 'utf8');
  } else {
    const dir = path.resolve(distDir, page.slug.replace(/^\/+/, ''));
    fs.mkdirSync(dir, {recursive: true});
    fs.writeFileSync(path.resolve(dir, 'index.html'), html, 'utf8');
  }
}

// 404.html for static hosts & production Express fallback
const notFoundHtml = baseHtml
  .replace(/\s*<script id="amrodent-json-ld"[^>]*>[\s\S]*?<\/script>/g, '')
  .replace(/<link\s+rel="canonical"[^>]*>/, '')
  .replace(/<title>[\s\S]*?<\/title>/, '<title>הדף לא נמצא (404) | AmroDent ירושלים</title>')
  .replace(/<meta\s+name="robots"[^>]*>/, '<meta name="robots" content="noindex, follow" />')
  .replace(/<meta\s+name="description"[\s\S]*?\/>/, '<meta name="description" content="העמוד שחיפשתם אינו זמין. חזרו לדף הבית של מרפאת AmroDent במושבה הגרמנית בירושלים." />');
fs.writeFileSync(path.resolve(distDir, '404.html'), notFoundHtml, 'utf8');

await publishEnglish(distDir,baseHtml,homeHtml);
// Preload exactly the responsive candidate set that the browser will use.
// Put hydration after the static markup so it cannot crowd out the main image.
for (const page of ALL_PAGES) {
  for (const lang of ['', 'en']) {
    const target = path.join(distDir, lang, page.slug.slice(1), 'index.html');
    let html = fs.readFileSync(target, 'utf8');
    const hero = [...html.matchAll(/<picture>[\s\S]*?<\/picture>/gi)]
      .map(m=>m[0]).find(pic => /<img\b[^>]*fetchpriority="high"/i.test(pic));
    const source = hero?.match(/<source\b[^>]*type="image\/avif"[^>]*>/i)?.[0];
    const candidates = source?.match(/\bsrcset="([^"]+)"/i)?.[1];
    const sizes = source?.match(/\bsizes="([^"]+)"/i)?.[1];
    if (candidates && sizes) {
      const policy = /referrerpolicy="no-referrer"/i.test(hero) ? ' referrerpolicy="no-referrer"' : '';
      const link = '<link rel="preload" as="image" type="image/avif" fetchpriority="high" imagesrcset="'+candidates+'" imagesizes="'+sizes+'"'+policy+'>';
      html = html.replace(/<meta[^>]*name="viewport"[^>]*>/i, tag => tag+'\n'+link);
    }
    const client = html.match(/<script\b[^>]*src="\/assets\/[^"]+\.js"[^>]*><\/script>/i)?.[0];
    if (!client) throw new Error('Missing client module in '+target);
    const schema = html.match(/<script id="amrodent-json-ld"[^>]*>[\s\S]*?<\/script>/i)?.[0];
    if (!schema) throw new Error('Missing structured data in '+target);
    const fonts = fontStyles ? '<style media="print" data-site-fonts>'+fontStyles+'</style>' : '';
    html = html.replace(client, '').replace(schema, '').replace('</head>', () => fonts+'</head>')
      .replace('</body>', () => client+schema+'</body>');
    fs.writeFileSync(target, html);
  }
}

// Enriched sitemap.xml with image namespace (100% live assets)
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${ALL_PAGES.flatMap(p => ['he','en'].map(code => {
  const urls = languageUrls(p.slug);
  const loc = urls[code];
  const imgUrl = `${SITE_URL}${getRouteOgImagePath(p.slug)}`;
  return `  <url>
    <loc>${esc(loc)}</loc>
    <lastmod>${code === 'en' && !videoGuides[p.slug] ? EN_DATE : modifiedOn(p.slug)}</lastmod>
    ${Object.entries(urls).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${esc(href)}"/>`).join('\n    ')}
    <priority>${esc(String(p.priority || 0.5))}</priority>
    <image:image>
      <image:loc>${esc(imgUrl)}</image:loc>
      </image:image>
  </url>`;
})).join('\n')}
</urlset>
`;
fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

// robots.txt
fs.writeFileSync(
  path.resolve(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /crm-full/\nDisallow: /crm-v2/\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  'utf8'
);

// Cloudflare Pages _redirects template
fs.writeFileSync(
  path.resolve(distDir, '_redirects'),
  `# AmroDent 301 Redirects Template — verify exact legacy WordPress URLs from Search Console before launch\n# /old-wordpress-path /dental-implants-jerusalem 301\n/* /404.html 404\n`,
  'utf8'
);

console.log(`Generated ${ALL_PAGES.length} static SEO HTML pages (100% single-source synced) with full JSON-LD, verified sameAs (${verifiedSameAs.length}), og:image, twitter cards, canonical URLs, 404.html, image sitemap.xml, robots.txt, and _redirects.`);

// GEO build gate: validate public pages only, never inspect private CRM data.
const catalog = treatmentCatalog(SITE_URL).itemListElement;
const seen = new Set();
for (const page of ALL_PAGES) {
  const url = SITE_URL + page.slug;
  if (seen.has(url) || /^\/(crm(?:-[^/]+)?|staff|api)(\/|$)/i.test(page.slug)) throw new Error('Invalid public SEO route: ' + page.slug);
  seen.add(url);
  const file = path.join(distDir, page.slug.replace(/^\//, ''), 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes('<link rel="canonical" href="' + esc(url) + '"')) throw new Error('Canonical mismatch: ' + url);
  const match = html.match(/<script id="amrodent-json-ld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) throw new Error('Missing JSON-LD: ' + url);
  const graph = JSON.parse(match[1])['@graph'];
  if (['/', '/about-dr-amro', '/dental-implants-jerusalem', '/full-mouth-rehabilitation-jerusalem', '/deep-sedation', '/clear-aligners', '/wisdom-tooth-extraction'].includes(page.slug)) {
    if (!html.includes('<title>' + esc(page.title) + '</title>') || !html.includes('<h1') || !html.includes(page.h1)) throw new Error('Missing treatment heading or title: ' + url);
    const entity = graph.find(node => node['@id'] === url + '#webpage');
    if (['/', '/about-dr-amro'].includes(page.slug)) {
      const expected = SITE_URL + (page.slug === '/' ? '/#clinic' : '/#dr-amro');
      if (entity?.mainEntity?.['@id'] !== expected) throw new Error('Incorrect clinic or dentist identity: ' + url);
    } else if (!graph.some(node => node['@id'] === url + '#service' && node.provider?.['@id'] === SITE_URL + '/#clinic')) throw new Error('Missing service provider: ' + url);
  }
  const pageNode = graph.find(node => node['@id'] === url + '#webpage');
  for (const source of pageNode?.citation || []) {
    if (!html.includes('href="' + esc(source) + '"')) throw new Error('Citation not visible on ' + url + ': ' + source);
  }
  if (page.slug === '/articles') {
    const paths = pageNode.mainEntity.itemListElement.map(item => item.url.slice(SITE_URL.length));
    for (const slug of paths) {
      if (!ALL_PAGES.some(p => p.slug === slug) || !html.includes('href="' + slug + '"')) throw new Error('Guide link missing: ' + slug);
    }
    if (new Set(paths).size !== paths.length || catalog.some(offer => !paths.includes(offer.url.slice(SITE_URL.length)))) throw new Error('Incomplete treatment directory');
  }
  const listed = catalog.find(offer => offer.url === url);
  if (listed) {
    const id = listed.itemOffered['@id'];
    const entity = graph.find(node => node['@id'] === url + '#webpage');
    if (entity?.mainEntity?.['@id'] !== id || !graph.some(node => node['@id'] === id && node.url === url)) throw new Error('Treatment URL mismatch: ' + url);
  }
  if (!graph.some(node => node['@id'] === SITE_URL + '/#clinic')) throw new Error('Missing clinic entity: ' + url);
  if (!graph.some(node => node['@id'] === url + '#webpage')) throw new Error('Missing page entity: ' + url);
}
console.log('GEO validation passed for ' + seen.size + ' public pages.');

// Generate a PNG-backed Windows icon for crawlers requesting the legacy root URL.
const iconPath = path.join(distDir, 'favicon.ico');
const logoPath = ['media/amrodent-logo.png', 'media/brand/amrodent-logo-official.png']
  .map(file => path.join(distDir, file)).find(file => fs.existsSync(file));
if (logoPath && !fs.existsSync(iconPath)) {
  const png = await sharp(logoPath).resize(96, 96, {fit: 'contain', background: '#ffffff'}).png().toBuffer();
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header[6] = header[7] = 96;
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18);
  fs.writeFileSync(iconPath, Buffer.concat([header, png]));
}
const checkedAssets = new Set();
for (const {slug} of ALL_PAGES) {
  const source = fs.readFileSync(path.join(distDir, slug.slice(1), 'index.html'), 'utf8');
  for (const [asset] of source.matchAll(/\/media\/optimized\/[a-f0-9]+-\d+\.(?:webp|avif)|\/assets\/index-[a-zA-Z0-9_-]+\.(?:css|js)/g)) {
    if (checkedAssets.has(asset)) continue;
    const target = path.join(distDir, asset.slice(1));
    if (!fs.existsSync(target) || !fs.statSync(target).size) throw new Error('Missing asset on ' + slug + ' ' + asset);
    checkedAssets.add(asset);
  }
}
console.log('Public asset checks', checkedAssets.size, 'favicon', fs.existsSync(iconPath));

// The player defers MP4 and caption requests, so verify those files at build time.
for (const [slug, guide] of Object.entries(videoGuides)) {
  const files = videoFiles(guide);
  for (const src of Object.values(files)) {
    const file = path.join(distDir, src);
    if (!fs.statSync(file).size) throw Error('Empty video asset ' + src);
    if (src.endsWith('.vtt') && !fs.readFileSync(file, 'utf8').startsWith('WEBVTT')) throw Error('Invalid captions ' + src);
  }
  for (const lang of ['', 'en']) {
    const html = fs.readFileSync(path.join(distDir, lang, slug, 'index.html'), 'utf8');
    if (!html.includes('data-video-guide="' + guide.id + '"') ||
        !html.includes('src="' + files.poster + '"') ||
        !html.includes('"contentUrl":"' + SITE_URL + files.src + '"') ||
        html.includes('src="' + files.src + '"')) throw Error('Invalid video guide on ' + lang + slug);
  }
}
console.log('Checked video assets and deferred players for', Object.keys(videoGuides).length, 'pairs of pages');
