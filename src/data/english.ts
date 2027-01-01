import type {SitePage} from './types';
import {ALL_PAGES} from './allPages';
import {enClinic} from './enClinic';
import {enImplants} from './enImplants';
import {enServices} from './enServices';
import {enGroupNames, enSources} from './enReferences';
export {enSources};
import {guideGroups} from './patientGuides';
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
export const enGroups = guideGroups.map(([,items],i)=>({
  title: enGroupNames[i], pages: items.map(([slug])=>english[slug])
}));
export function visual(page:SitePage) {
  if(page.slug==='/' || page.slug==='/about-dr-amro') return [DOCTOR_PORTRAIT.ivoryCutout, 'Dr. Saadallah Amro, dentist at AmroDent in Jerusalem'];
  const names = {reception:'Reception and waiting area',operatory:'Dental treatment room',consultation:'Consultation room',digitalScanner:'Digital planning workstation',zirconiaMacro:'Dental treatment room',exterior:'Reception desk'};
  return [PREVIEW_IMAGES[page.heroImageKey], names[page.heroImageKey]+' at AmroDent in Jerusalem'];
}
