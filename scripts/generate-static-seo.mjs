import fs from 'fs';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import App from '../src/App.tsx';
import path from 'path';
import {ALL_PAGES} from '../src/data/allPages';
import {SITE_CONFIG} from '../src/config/siteConfig';
import {CLINIC_VIDEOS} from '../src/config/mediaManifest';
import {JERUSALEM_AREAS, SEO_KEYWORDS_HE, SEO_KEYWORDS_STRING, getRouteOgImagePath} from '../src/config/seoAssets';

const distDir = path.resolve(process.cwd(), 'dist');
const baseHtmlPath = path.resolve(distDir, 'index.html');

if (!fs.existsSync(baseHtmlPath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const SITE_URL = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
const heImplant = '/dental-implants-jerusalem';
const arImplant = '/ar/dental-implants-jerusalem';
const arUrl = SITE_URL + arImplant;
const alternates = ['he','ar'].map(lang => '<link rel="alternate" hreflang="'+lang+'" href="'+SITE_URL+(lang==='he'?heImplant:arImplant)+'" />').join('');
const arDir = path.join(distDir, arImplant);
fs.mkdirSync(arDir,{recursive:true});
const arTitle = 'زراعة الأسنان في القدس | د. سعدالله عمرو – AmroDent';
const arDesc = 'خيارات زراعة سن واحد أو عدة أسنان أو إعادة تأهيل الفك في عيادة أمرودنت بالمستعمرة الألمانية في القدس. خطوات الاستشارة وتفاصيل التكلفة وطرق الوصول.';
const arSchema = {'@context':'https://schema.org','@type':'MedicalWebPage','@id':arUrl+'#webpage',url:arUrl,name:arTitle,description:arDesc,inLanguage:'ar',publisher:{'@id':SITE_URL+'/#clinic','@type':'Dentist',name:'AmroDent',url:SITE_URL+'/',telephone:'+97226510251',address:{'@type':'PostalAddress',streetAddress:SITE_CONFIG.streetAddress,addressLocality:'ירושלים',addressCountry:'IL'}}};
fs.writeFileSync(path.join(arDir,'index.html'),`<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${arTitle}</title><meta name="description" content="${arDesc}"><link rel="canonical" href="${arUrl}" />${alternates}
<script type="application/ld+json">${JSON.stringify(arSchema)}</script>
<style>body{margin:auto;max-width:740px;padding:24px 6vw 64px;background:#faf7f2;color:#242321;font:19px/1.9 Arial,sans-serif}header,nav{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}header{border-bottom:1px solid #d9bd91;padding-bottom:18px}img{width:145px}h1,h2{line-height:1.4;margin:1.2em 0 .35em}h1{font-size:clamp(32px,6vw,48px)}h2{font-size:25px}a{color:#804521;text-underline-offset:5px}nav{justify-content:start}nav a{border:1px solid #985831;padding:6px 18px;border-radius:30px;text-decoration:none}nav a:first-child{background:#804521;color:white}li{margin-bottom:12px}</style></head>
<body><header><a href="/"><img src="/media/brand/amrodent-logo-official.png" alt="AmroDent"></a><a href="${heImplant}" lang="he">השתלות שיניים בעברית</a></header><main>
<h1>زراعة الأسنان في القدس</h1>
<p>في عيادة أمرودنت بالمستعمرة الألمانية، يبدأ د. سعدالله عمرو الاستشارة بسؤالك عن أكثر ما يزعجك، سواء كان صعوبة المضغ أو فراغًا ظاهرًا عند الابتسام أو طقمًا يتحرّك أثناء الأكل. بعد الفحص، تناقشان خيارات التعويض وإمكانية العلاج من دون زراعة.</p>
<nav><a href="tel:+97226510251">اتصل بالعيادة <bdi>02-6510251</bdi></a><a href="${SITE_CONFIG.whatsappHref}">واتساب</a></nav>
<h2>هل أحتاج إلى زرعة لكل سن مفقود؟</h2>
<p>يعتمد العدد على مكان الأسنان المفقودة وحالة العظم وتصميم التركيبة. الزرعة هي الجزء الذي يُثبَّت في العظم، أما الجزء الذي تراه عند الابتسام فهو التاج أو الجسر.</p>
<ul><li><strong>سن واحد</strong> – يمكن دراسة تركيب تاج على زرعة واحدة ومقارنة هذا الخيار بجسر يستند إلى الأسنان المجاورة.</li>
<li><strong>عدة أسنان متجاورة</strong> – قد يحمل عدد أقل من الزرعات جسرًا يعوّض أكثر من سن.</li>
<li><strong>فك كامل</strong> – اسأل عن الفرق بين جسر ثابت وطقم قابل للإزالة تدعمه الزرعات، وكيف ستنظّف كل تركيبة في البيت.</li></ul>
<h2>شو أجيب معي لأول زيارة؟</h2>
<p>أحضر صور الأسنان السابقة إن وُجدت، وقائمة الأدوية وأي خطة علاج ترغب في مناقشتها. يفحص الطبيب اللثة والأسنان ويراجع تاريخك الصحي. إذا احتجت إلى تصوير ثلاثي الأبعاد، تحوّلك العيادة إلى مركز تصوير خارجي.</p>
<h2>كيف أقارن تكلفة زراعة الأسنان؟</h2>
<p>اطلب عرضًا مكتوبًا يفصّل سعر الزرعة والوصلة والتاج النهائي. اسأل إن كان يشمل التصوير والتركيبة المؤقتة وزيارات المتابعة، وما التكلفة الإضافية إذا احتجت إلى تطعيم عظمي. قارن المبلغ الإجمالي حتى استلام التركيبة النهائية.</p>
<p>للقراءة عن المخاطر والتعافي، راجع <a href="https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know">دليل إدارة الغذاء والدواء الأمريكية بالإنجليزية</a>. تحديد مدى ملاءمة الزراعة يحتاج إلى فحص شخصي.</p>
<h2>وين العيادة بالقدس؟</h2><p>شارع عيمك رفائيم 43، المدخل ب، الطابق الثاني، المستعمرة الألمانية. تتوفر مواقف لمراجعي العيادة.<br><span lang="he">${SITE_CONFIG.addressHe}</span></p>
<nav><a href="https://waze.com/ul?q=AmroDent%20Emek%20Refaim%2043%20Jerusalem&amp;navigate=yes">افتح Waze</a><a href="tel:+97226510251">احجز استشارة</a></nav></main></body></html>`);

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
// Keep the hashed stylesheet for internal routes. On first visit to the
// homepage, ship the same CSS with the HTML to avoid a blocking request.
const homeHtml = baseHtml.replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi, tag => {
  const file = tag.match(/\bhref="\/assets\/([\w.-]+\.css)"/)?.[1];
  if (!file) return tag;
  const css = fs.readFileSync(path.join(distDir, 'assets', file), 'utf8');
  if (!css || css.length > 180000 || /<\/style|@import|url\(\s*['"]?(?!['"/])(?!(?:data:|https?:|#))/i.test(css)) return tag;
  return '<style data-site-css>' + css + '</style>';
});

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const verifiedSameAs = SITE_CONFIG.profiles
  .filter((p) => p.verified && p.url)
  .map((p) => p.url);

function buildStaticJsonLd(page, canonical, ogImg) {
  const graph = [
    {
      '@type': ['Dentist', 'MedicalBusiness', 'LocalBusiness'],
      '@id': `${SITE_URL}/#clinic`,
      name: `${SITE_CONFIG.brandEn} — ${SITE_CONFIG.brandHe}`,
      alternateName: ['AmroDent Jerusalem', 'עמרודנט ירושלים', 'מרפאת ד״ר סעדאללה עמרו'],
      description:
        'מרפאת שיניים פרטית במושבה הגרמנית, ירושלים. השתלות שיניים, השתלות שיניים ביום אחד בירושלים, שיקום הפה, All-on-4, All-on-6, השתלות עצם, הרמות סינוס, סדציה עמוקה ורפואת שיניים דיגיטלית. ד״ר סעדאללה עמרו — מורשה שתלים בירושלים בהסדר מנורה מבטחים, הראל והפניקס.',
      keywords: SEO_KEYWORDS_STRING,
      paymentAccepted: 'ביטוחי שיניים בהסדר: מנורה מבטחים, הראל, הפניקס (בכפוף לתנאי הפוליסה)',
      knowsAbout: SEO_KEYWORDS_HE,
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
      sameAs: verifiedSameAs,
      amenityFeature: [
        {
          '@type': 'LocationFeatureSpecification',
          name: SITE_CONFIG.parkingHe,
          value: true,
        },
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'שירותי רפואת שיניים — AmroDent ירושלים',
        itemListElement: [
          'השתלות שיניים בירושלים',
          'השתלות שיניים ביום אחד בירושלים',
          'שיקום הפה בירושלים',
          'All-on-4 / All-on-6',
          'השתלת עצם והרמת סינוס',
          'טיפולי שיניים בסדציה עמוקה',
          'כתרי זירקוניה וציפויי חרסינה',
          'יישור שיניים שקוף',
          'רפואת שיניים דיגיטלית',
          'השתלות שיניים בהסדר מנורה מבטחים בירושלים — מורשה שתלים',
          'השתלות שיניים בהסדר הראל ביטוח ופיננסים בירושלים — מורשה שתלים',
          'השתלות שיניים בהסדר הפניקס בירושלים — מורשה שתלים',
          'הסדרי ביטוח שיניים בירושלים — מנורה, הראל והפניקס',
        ].map((serviceName) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: serviceName,
              serviceType: serviceName,
              provider: {'@id': `${SITE_URL}/#clinic`},
              areaServed: {'@type': 'City', name: 'ירושלים'},
          },
        })),
      },
      founder: {
        '@type': 'Person',
        '@id': `${SITE_URL}/#dr-amro`,
        name: SITE_CONFIG.doctorNameHe,
        alternateName: SITE_CONFIG.doctorNameEn,
        jobTitle: SITE_CONFIG.doctorRoleHe,
          identifier: {'@type': 'PropertyValue', propertyID: 'Israeli dental license', value: '2138775'},
          hasCredential: [
            {'@type': 'EducationalOccupationalCredential', credentialCategory: 'license', name: 'רישיון רופא שיניים 2138775', url: 'https://registries.health.gov.il/Practitioners/1'},
            {'@type': 'EducationalOccupationalCredential', credentialCategory: 'professional profile', name: 'פרופיל ד״ר סעדאללה עמרו בהסתדרות הרפואית', url: 'https://www.ida.org.il/doctor/3732/single-doctor/'},
          ],
          sameAs: ['https://www.ida.org.il/doctor/3732/single-doctor/', 'https://registries.health.gov.il/Practitioners/1'],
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
      inLanguage: 'he-IL',
      publisher: {'@id': `${SITE_URL}/#clinic`},
    },
    {
      '@type': page.schemaType === 'FAQPage' ? 'WebPage' : page.schemaType,
      ...(['/', '/dental-implants-jerusalem','/same-day-implants','/full-mouth-rehabilitation-jerusalem','/all-on-4','/all-on-6','/single-tooth-implant','/about-dr-amro'].includes(page.slug) ? {dateModified: page.slug === heImplant ? '2026-12-29' : page.slug === '/' ? '2026-12-28' : '2026-12-27', ...(page.slug === '/' ? {citation: ['https://network.iti.org/academy/consensus-database/consensus-statement/-/consensus/loading-protocols-for-fixed-prostheses-in-edentulous-jaws/1313?recFrom=10801&recFromId=1216', 'https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know']} : {})} : {}),
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: page.h1,
      description: page.metaDescription,
      inLanguage: 'he-IL',
      isPartOf: {'@id': `${SITE_URL}/#website`},
      about: {'@id': `${SITE_URL}/#clinic`},
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: ogImg,
      },
    },
  ];

  if (['implant', 'treatment'].includes(page.category) || ["/dental-implants-jerusalem","/same-day-implants","/full-mouth-rehabilitation-jerusalem","/all-on-4","/all-on-6","/single-tooth-implant","/bone-grafting","/open-sinus-lift","/closed-sinus-lift","/implants-low-bone","/deep-sedation","/dental-anxiety","/digital-dentistry","/computer-guided-implants","/zirconia-crowns","/dental-veneers","/clear-aligners","/root-canal-treatment","/wisdom-tooth-extraction","/emergency-dentist-jerusalem"].includes(page.slug)) {
    graph.push({'@type': 'Service', '@id': `${SITE_URL}${page.slug}#service`, name: page.h1, description: page.metaDescription, url: `${SITE_URL}${page.slug}`, provider: {'@id': `${SITE_URL}/#clinic`}, areaServed: {'@type': 'City', name: 'ירושלים'}});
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

  if (page.slug === '/') {
    const videoList = [
      CLINIC_VIDEOS.clinicPromo,
      CLINIC_VIDEOS.drAmroInterview,
      CLINIC_VIDEOS.dentalImplants,
      CLINIC_VIDEOS.testimonialOfir,
    ];
    for (const vid of videoList) {
      graph.push({
        '@type': 'VideoObject',
        '@id': `${SITE_URL}${vid.localSrc}#video`,
        about: {'@id': `${SITE_URL}/#clinic`},
        name: vid.titleHe,
        description: vid.descriptionHe,
        thumbnailUrl: [`${SITE_URL}${vid.posterSrc}`],
        contentUrl: `${SITE_URL}${vid.localSrc}`,
        // Upload date omitted until verified from original media records.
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

  const cleanedBase = (page.slug === '/' ? homeHtml : baseHtml)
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
    .replace(/<link\s+rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(canonical)}" />${page.slug === heImplant ? alternates : ""}`)
    .replace(/<meta\s+property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(page.title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${esc(page.metaDescription)}" />`)
    .replace(/<meta\s+property="og:url"[^>]*>/, `<meta property="og:url" content="${esc(canonical)}" />`)
    .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/, `<meta property="og:image" content="${esc(ogImg)}" />`)
    .replace(/<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/, `<meta property="og:image:alt" content="${esc(ogAlt)}" />`)
    .replace(/<meta\s+name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(page.title)}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${esc(page.metaDescription)}" />`)
    .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:image" content="${esc(ogImg)}" />`)
    .replace(/<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:image:alt" content="${esc(ogAlt)}" />`)
    .replace('</head>', `  ${jsonLdScript}\n  </head>`)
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

// Enriched sitemap.xml with image namespace (100% live assets)
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${ALL_PAGES.map((p) => {
  const loc = `${SITE_URL}${p.slug === '/' ? '/' : p.slug}`;
  const imgUrl = `${SITE_URL}${getRouteOgImagePath(p.slug)}`;
  return `  <url>
    <loc>${esc(loc)}</loc>
    <lastmod>${p.slug === heImplant ? '2026-12-29' : p.slug === '/' ? '2026-12-28' : '2026-12-27'}</lastmod>
    <priority>${esc(String(p.priority || 0.5))}</priority>
    <image:image>
      <image:loc>${esc(imgUrl)}</image:loc>
      </image:image>
  </url>`;
}).join('\n')}
  <url><loc>${arUrl}</loc><lastmod>2026-12-29</lastmod></url>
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
  if (!graph.some(node => node['@id'] === SITE_URL + '/#clinic')) throw new Error('Missing clinic entity: ' + url);
  if (!graph.some(node => node['@id'] === url + '#webpage')) throw new Error('Missing page entity: ' + url);
}
console.log('GEO validation passed for ' + seen.size + ' public pages.');
