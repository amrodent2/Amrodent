export type PageCategory =
  | 'home'
  | 'implants'
  | 'rehabilitation'
  | 'surgery'
  | 'sedation'
  | 'digital'
  | 'aesthetics'
  | 'general'
  | 'pricing'
  | 'clinic'
  | 'legal'
  | 'info';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TreatmentStage {
  step: string;
  title: string;
  description: string;
}

export interface EditorialSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ComparisonTable {
  heading: string;
  columns: string[];
  rows: string[][];
}

export interface MedicalContentMetadata {
  author?: string;
  authorRole?: string;
  authorLicense?: string;
  datePublished?: string;
  dateModified?: string;
  lastReviewed?: string;
  reviewedBy?: string;
  medicalReferences: string[];
  contentStatus: 'general-information' | 'individual-consultation-required';
}

export interface SitePage {
  slug: string; // e.g. '/dental-implants-jerusalem' or '/'
  navLabel: string;
  title: string; // Unique SEO <title>
  metaDescription: string; // Unique meta description
  h1: string;
  kicker: string;
  lead: string;
  category: PageCategory;
  schemaType: 'WebPage' | 'MedicalWebPage' | 'AboutPage' | 'ContactPage' | 'FAQPage' | 'CollectionPage';
  heroImageKey: 'reception' | 'operatory' | 'digitalScanner' | 'consultation' | 'zirconiaMacro' | 'exterior';
  videoKey?: 'clinicPromo' | 'dentalImplants' | 'drAmroInterview' | 'testimonialOfir';
  overviewParagraphs: string[];
  indications?: string[];
  alternatives?: string[];
  stages?: TreatmentStage[];
  risksAndLimitations?: string[];
  recoveryAndMaintenance?: string[];
  extraSections?: EditorialSection[];
  comparisonTables?: ComparisonTable[];
  faqs: FaqItem[];
  relatedSlugs: string[];
  ctaHeadline?: string;
  ctaSubtitle?: string;
  landingFocus?: boolean;
  priority: number; // for sitemap.xml
  medicalMetadata?: MedicalContentMetadata;
}
