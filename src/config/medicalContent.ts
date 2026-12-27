import type {MedicalContentMetadata, SitePage} from '../data/types';

export const DR_AMRO_AUTHOR = {
  name: 'ד״ר סעדאללה עמרו',
  nameEn: 'Dr. Saadallah Amro',
  role: 'רופא שיניים ומייסד מרפאת AmroDent',
  license: '2138775',
} as const;

export const DEFAULT_MEDICAL_METADATA: MedicalContentMetadata = {
  medicalReferences: [],
  contentStatus: 'individual-consultation-required',
};

const IMPLANT_REFERENCE_SLUGS = new Set([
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
]);

const IMPLANT_REFERENCES = [
  'https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know',
  'https://www.mouthhealthy.org/all-topics-a-z/implants',
];

export function getMedicalContentMetadata(page: Pick<SitePage, 'medicalMetadata' | 'slug'>): MedicalContentMetadata {
  const defaultReferences = IMPLANT_REFERENCE_SLUGS.has(page.slug) ? IMPLANT_REFERENCES : [];
  return {
    ...DEFAULT_MEDICAL_METADATA,
    ...page.medicalMetadata,
    medicalReferences: page.medicalMetadata?.medicalReferences ?? defaultReferences,
  };
}

const MEDICAL_PROCEDURE_SLUGS = new Set([
  ...IMPLANT_REFERENCE_SLUGS,
  '/deep-sedation',
  '/root-canal-treatment',
  '/wisdom-tooth-extraction',
]);

export function getMedicalProcedureId(page: Pick<SitePage, 'slug'>, siteUrl: string): string | undefined {
  return MEDICAL_PROCEDURE_SLUGS.has(page.slug) ? `${siteUrl}${page.slug}#procedure` : undefined;
}
