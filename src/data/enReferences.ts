import {pageEvidence} from './patientGuides';

export const enGroupNames = ['Replacing missing teeth', 'Scans, bone and surgical planning', 'Keeping and restoring teeth', 'Comfort, urgent care and costs'];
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

