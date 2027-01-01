import type {SitePage} from './types';
import {ALL_PAGES} from './allPages';
import {enClinic} from './enClinic';
import {enImplants} from './enImplants';
import {enServices} from './enServices';
import {pageEvidence, guideGroups} from './patientGuides';
import {PREVIEW_IMAGES, DOCTOR_PORTRAIT} from '../config/mediaManifest';

type PageCopy = Omit<SitePage, 'slug' | 'category' | 'schemaType' | 'heroImageKey' | 'videoKey' | 'relatedSlugs' | 'priority' | 'landingFocus'>;
const copy: Record<string, PageCopy> = {...enClinic, ...enImplants, ...enServices};
if (Object.keys(copy).length !== ALL_PAGES.length) throw Error('The English page catalog is incomplete');

// Share structure and media, but never fall back to Hebrew copy.
export const EN_PAGES: SitePage[] = ALL_PAGES.map(({slug, category, schemaType, heroImageKey, videoKey, relatedSlugs, priority}) => {
  if (!copy[slug]) throw Error('Missing English page ' + slug);
  return {slug, category, schemaType, heroImageKey, videoKey, relatedSlugs, priority, ...copy[slug]};
});
export const english: Record<string, SitePage> = Object.fromEntries(EN_PAGES.map(p=>[p.slug,p]));
const groups = ['Replacing missing teeth', 'Scans, bone and surgical planning', 'Keeping and restoring teeth', 'Comfort, urgent care and costs'];
export const enGroups = guideGroups.map(([,items],i)=>({
  title: groups[i], pages: items.map(([slug])=>english[slug])
}));
const labels: Record<string,string> = {
  'www.fda.gov':'FDA · Dental implants, risks and follow-up care',
  'aaoinfo.org':'American Association of Orthodontists · Clear aligners',
  'www.nhs.uk':'NHS · Wisdom tooth removal',
  'madeforthismoment.asahq.org':'American Society of Anesthesiologists · IV sedation',
  'www.mouthhealthy.org':'American Dental Association · Dental bridges',
  'www.perio.org':'American Academy of Periodontology · Implant procedures',
};
const more: Record<string, string[][]> = {
  '/emergency-dentist-jerusalem':[
    ['Israeli government · Emergency numbers','https://www.gov.il/en/pages/emergency_inforamation'],
    ['NHS · Dental abscess symptoms and warning signs','https://www.nhs.uk/conditions/dental-abscess/']
  ],
  '/root-canal-treatment':[['American Association of Endodontists · Root canal treatment','https://www.aae.org/patients/root-canal-treatment/root-canal-pain/']],
  '/zirconia-crowns':[['American Dental Association · Materials for crowns and other restorations','https://www.ada.org/resources/ada-library/oral-health-topics/materials-for-indirect-restorations']],
  '/dental-veneers':[['American Dental Association · Veneers','https://www.mouthhealthy.org/all-topics-a-z/veneers']]
};
export function enSources(slug:string) {
  return [...(pageEvidence(slug).citation || []).map(url => {
    const label = url.includes('placement-and-loading') ? 'ITI · When implants are placed and loaded' :
      url.includes('number-of-implants') ? 'ITI · The number of implants for a full arch' :
      url.includes('sinus-augmentation') ? 'American Academy of Periodontology · Sinus augmentation' :
      url.includes('single-tooth-dental') ? 'American Academy of Periodontology · Single-tooth implants' :
      labels[new URL(url).hostname] || new URL(url).hostname;
    return [label,url];
  }), ...(more[slug] || [])];
}

export function visual(page:SitePage) {
  if(page.slug==='/' || page.slug==='/about-dr-amro') return [DOCTOR_PORTRAIT.ivoryCutout, 'Dr. Saadallah Amro, dentist at AmroDent in Jerusalem'];
  const names = {reception:'Reception and waiting area',operatory:'Dental treatment room',consultation:'Consultation room',digitalScanner:'Digital planning workstation',zirconiaMacro:'Dental treatment room',exterior:'Reception desk'};
  return [PREVIEW_IMAGES[page.heroImageKey], names[page.heroImageKey]+' at AmroDent in Jerusalem'];
}
