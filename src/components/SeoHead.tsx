import {useEffect} from 'react';
import {SitePage} from '../data/types';
import {SITE_CONFIG} from '../config/siteConfig';
import {CLINIC_VIDEOS} from '../config/mediaManifest';
import {JERUSALEM_AREAS, SEO_KEYWORDS_HE, SEO_KEYWORDS_STRING, getRouteOgImagePath} from '../config/seoAssets';

interface SeoHeadProps {
  page: SitePage;
  isNotFound?: boolean;
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLinkTag(selector: string, rel: string, href: string, extra?: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        el.setAttribute(k, v);
      }
    }
    document.head.appendChild(el);
  }
  el.href = href;
}

export function SeoHead({page, isNotFound = false}: SeoHeadProps) {
  useEffect(() => {
    const pageTitle = isNotFound ? 'הדף לא נמצא (404) | AmroDent ירושלים' : page.title;
    const description = isNotFound
      ? 'העמוד שחיפשתם אינו זמין. חזרו לדף הבית של מרפאת AmroDent במושבה הגרמנית בירושלים.'
      : page.metaDescription;
    const canonicalUrl = `${SITE_CONFIG.siteUrl}${page.slug === '/' ? '/' : page.slug}`;
    const ogImagePath = getRouteOgImagePath(page.slug);
    const ogImage = `${SITE_CONFIG.siteUrl}${ogImagePath}`;
    const ogImageAlt = isNotFound
      ? 'מרפאת השיניים AmroDent במושבה הגרמנית, ירושלים'
      : `${page.h1} — מרפאת השיניים AmroDent במושבה הגרמנית, ירושלים`;
    const verifiedSameAs = SITE_CONFIG.profiles
      .filter((p) => p.verified && p.url)
      .map((p) => p.url as string);

    document.title = pageTitle;
    document.documentElement.lang = 'he';
    document.documentElement.dir = 'rtl';

    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', SEO_KEYWORDS_STRING);
    setMetaTag(
      'meta[name="robots"]',
      'name',
      'robots',
      isNotFound ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

    setMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMetaTag('meta[property="og:locale"]', 'property', 'og:locale', 'he_IL');
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', ogImageAlt);

    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);
    setMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', ogImageAlt);

    setLinkTag('link[rel="canonical"]', 'canonical', canonicalUrl);

    const graph: Record<string, unknown>[] = [
      {
        '@type': ['Dentist', 'MedicalBusiness', 'LocalBusiness'],
        '@id': `${SITE_CONFIG.siteUrl}/#clinic`,
        name: `${SITE_CONFIG.brandEn} — ${SITE_CONFIG.brandHe}`,
        alternateName: ['AmroDent Jerusalem', 'עמרודנט ירושלים', 'מרפאת ד״ר סעדאללה עמרו'],
        description:
          'מרפאת שיניים פרטית במושבה הגרמנית, ירושלים. השתלות שיניים, השתלות שיניים ביום אחד בירושלים, שיקום הפה, All-on-4, All-on-6, השתלות עצם, הרמות סינוס, סדציה עמוקה ורפואת שיניים דיגיטלית. ד״ר סעדאללה עמרו — מורשה שתלים בירושלים בהסדר מנורה מבטחים, הראל והפניקס.',
        keywords: SEO_KEYWORDS_STRING,
        paymentAccepted: 'ביטוחי שיניים בהסדר: מנורה מבטחים, הראל, הפניקס (בכפוף לתנאי הפוליסה)',
        knowsAbout: SEO_KEYWORDS_HE,
        url: SITE_CONFIG.siteUrl,
        logo: `${SITE_CONFIG.siteUrl}/media/brand/amrodent-logo-official.png`,
        image: [
          `${SITE_CONFIG.siteUrl}/media/images/clinic-12.jpg`,
          `${SITE_CONFIG.siteUrl}/media/images/clinic-4.jpg`,
          `${SITE_CONFIG.siteUrl}/media/images/dr-amro-portrait-2.jpg`,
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
        mainEntityOfPage: {'@id': `${SITE_CONFIG.siteUrl}/#webpage`},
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
              provider: {'@id': `${SITE_CONFIG.siteUrl}/#clinic`},
              areaServed: {'@type': 'City', name: 'ירושלים'},
            },
          })),
        },
        founder: {
          '@type': 'Person',
          '@id': `${SITE_CONFIG.siteUrl}/#dr-amro`,
          name: SITE_CONFIG.doctorNameHe,
          alternateName: SITE_CONFIG.doctorNameEn,
          jobTitle: SITE_CONFIG.doctorRoleHe,
          identifier: {'@type': 'PropertyValue', propertyID: 'Israeli dental license', value: '2138775'},
          hasCredential: [
            {'@type': 'EducationalOccupationalCredential', credentialCategory: 'license', name: 'רישיון רופא שיניים 2138775', url: 'https://registries.health.gov.il/Practitioners/1'},
            {'@type': 'EducationalOccupationalCredential', credentialCategory: 'professional profile', name: 'פרופיל ד״ר סעדאללה עמרו בהסתדרות הרפואית', url: 'https://www.ida.org.il/doctor/3732/single-doctor/'},
          ],
          sameAs: ['https://www.ida.org.il/doctor/3732/single-doctor/'],
          url: `${SITE_CONFIG.siteUrl}/about-dr-amro`,
          knowsAbout: ['רופא שיניים', 'רפואת שיניים', 'השתלות שיניים', 'שיקום הפה', 'כירורגיה דנטלית'],
          knowsLanguage: ['he', 'ar', 'en'],
          image: `${SITE_CONFIG.siteUrl}/media/images/dr-amro-portrait-2.jpg`,
          alumniOf: {'@type': 'CollegeOrUniversity', name: 'October 6 University'},
          worksFor: {'@id': `${SITE_CONFIG.siteUrl}/#clinic`},
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_CONFIG.siteUrl}/#website`,
        url: SITE_CONFIG.siteUrl,
        name: `${SITE_CONFIG.brandEn} — ${SITE_CONFIG.brandHe}`,
        inLanguage: 'he-IL',
        publisher: {'@id': `${SITE_CONFIG.siteUrl}/#clinic`},
      },
    ];

    if (!isNotFound) {
      graph.push({
        '@type': page.schemaType === 'FAQPage' ? 'WebPage' : page.schemaType,
      ...(['/', '/dental-implants-jerusalem','/same-day-implants','/full-mouth-rehabilitation-jerusalem','/all-on-4','/all-on-6','/single-tooth-implant','/about-dr-amro','/clear-aligners','/deep-sedation','/wisdom-tooth-extraction'].includes(page.slug) ? {dateModified: ['/','/about-dr-amro','/full-mouth-rehabilitation-jerusalem','/dental-implants-jerusalem','/deep-sedation','/clear-aligners','/wisdom-tooth-extraction'].includes(page.slug) ? '2026-12-29' : '2026-12-27', ...(page.slug === '/' ? {citation: ['https://network.iti.org/academy/consensus-database/consensus-statement/-/consensus/loading-protocols-for-fixed-prostheses-in-edentulous-jaws/1313?recFrom=10801&recFromId=1216', 'https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know']} : {})} : {}),
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: page.h1,
        description: page.metaDescription,
        inLanguage: 'he-IL',
        isPartOf: {'@id': `${SITE_CONFIG.siteUrl}/#website`},
        about: {'@id': `${SITE_CONFIG.siteUrl}/#${page.slug === '/about-dr-amro' ? 'dr-amro' : 'clinic'}`},
        ...(['/','/about-dr-amro'].includes(page.slug) ? {mainEntity: {'@id': `${SITE_CONFIG.siteUrl}/#${page.slug === '/' ? 'clinic' : 'dr-amro'}`}} : {}),
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: ogImage,
        },
      });

  if (['implant', 'treatment'].includes(page.category) || ["/dental-implants-jerusalem","/same-day-implants","/full-mouth-rehabilitation-jerusalem","/all-on-4","/all-on-6","/single-tooth-implant","/bone-grafting","/open-sinus-lift","/closed-sinus-lift","/implants-low-bone","/deep-sedation","/dental-anxiety","/digital-dentistry","/computer-guided-implants","/zirconia-crowns","/dental-veneers","/clear-aligners","/root-canal-treatment","/wisdom-tooth-extraction","/emergency-dentist-jerusalem"].includes(page.slug)) {
    graph.push({'@type': 'Service', '@id': `${SITE_CONFIG.siteUrl}${page.slug}#service`, name: page.h1, serviceType: page.navLabel, mainEntityOfPage: {'@id': `${canonicalUrl}#webpage`}, description: page.metaDescription, url: `${SITE_CONFIG.siteUrl}${page.slug}`, provider: {'@id': `${SITE_CONFIG.siteUrl}/#clinic`}, areaServed: {'@type': 'City', name: 'ירושלים'}});
  }

      const breadcrumbItems: Record<string, unknown>[] = [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'דף הבית',
          item: `${SITE_CONFIG.siteUrl}/`,
        },
      ];
      if (page.slug !== '/') {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 2,
          name: page.navLabel,
          item: canonicalUrl,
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
        '@id': `${SITE_CONFIG.siteUrl}${vid.localSrc}#video`,
        about: {'@id': `${SITE_CONFIG.siteUrl}/#clinic`},
            name: vid.titleHe,
            description: vid.descriptionHe,
            thumbnailUrl: [`${SITE_CONFIG.siteUrl}${vid.posterSrc}`],
            contentUrl: `${SITE_CONFIG.siteUrl}${vid.localSrc}`,
            // First successful site deployment with these four video paths (fc2c360).
        uploadDate: vid.uploadDate || '2026-12-21T06:55:50Z',
            duration: vid.durationSec ? `PT${vid.durationSec}S` : undefined,
            inLanguage: 'he-IL',
            publisher: {'@id': `${SITE_CONFIG.siteUrl}/#clinic`},
          });
        }
      }

      if (page.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          isPartOf: {'@id': `${canonicalUrl}#webpage`},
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
    }

    const scriptId = 'amrodent-json-ld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [page, isNotFound]);

  return null;
}
