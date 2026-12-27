import {SitePage} from './types';
import {IMPLANT_PAGES} from './pagesImplants';
import {TREATMENT_PAGES} from './pagesTreatments';
import {CLINIC_PAGES} from './pagesClinic';

export const ALL_PAGES: SitePage[] = [
  ...IMPLANT_PAGES,
  ...TREATMENT_PAGES,
  ...CLINIC_PAGES,
];

export const PAGE_BY_SLUG: Record<string, SitePage> = Object.fromEntries(
  ALL_PAGES.map((page) => [page.slug, page])
);

export const PRIMARY_TREATMENT_SLUGS = [
  '/dental-implants-jerusalem',
  '/full-mouth-rehabilitation-jerusalem',
  '/same-day-implants',
  '/all-on-4',
  '/all-on-6',
  '/single-tooth-implant',
  '/bone-grafting',
  '/open-sinus-lift',
  '/closed-sinus-lift',
  '/implants-low-bone',
  '/deep-sedation',
  '/dental-anxiety',
  '/digital-dentistry',
  '/computer-guided-implants',
  '/zirconia-crowns',
  '/dental-veneers',
  '/clear-aligners',
  '/root-canal-treatment',
  '/wisdom-tooth-extraction',
  '/emergency-dentist-jerusalem',
] as const;

export const FOOTER_NAV_GROUPS = [
  {
    title: 'השתלות וכירורגיה',
    slugs: [
      '/dental-implants-jerusalem',
      '/same-day-implants',
      '/single-tooth-implant',
      '/bone-grafting',
      '/open-sinus-lift',
      '/closed-sinus-lift',
      '/implants-low-bone',
    ],
  },
  {
    title: 'שיקום הפה ואסתטיקה',
    slugs: [
      '/full-mouth-rehabilitation-jerusalem',
      '/all-on-4',
      '/all-on-6',
      '/zirconia-crowns',
      '/dental-veneers',
      '/clear-aligners',
      '/digital-dentistry',
      '/computer-guided-implants',
    ],
  },
  {
    title: 'טיפולים ונוחות המטופל',
    slugs: [
      '/deep-sedation',
      '/dental-anxiety',
      '/root-canal-treatment',
      '/wisdom-tooth-extraction',
      '/emergency-dentist-jerusalem',
      '/dental-implant-prices',
    ],
  },
  {
    title: 'המרפאה ומידע משפטי',
    slugs: [
      '/about-dr-amro',
      '/editorial-policy',
      '/insurance-jerusalem',
      '/gallery-patient-stories',
      '/articles',
      '/faq',
      '/contact',
      '/privacy',
      '/accessibility',
    ],
  },
] as const;
