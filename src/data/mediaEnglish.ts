import {BEFORE_AFTER_CASES, type VideoMediaItem, type GalleryMediaItem} from '../config/mediaManifest';

// Captions follow their media IDs, even if the running order changes.
const cases: Record<string,[string,string,string]> = {
  'ba-full-arch-1':['A full arch supported by implants','Implants and restoration','Digital planning for a complete arch, with attention to chewing and appearance.'],
  'ba-veneers-woman':['Closing spaces with porcelain veneers','Cosmetic dentistry','Planning the contours and shade of the teeth for a balanced smile.'],
  'ba-rehab-man':['Restoring a full arch and balancing the bite','Full-mouth rehabilitation','A full-arch restoration planned with 3D imaging.'],
  'ba-aesthetics-man':['Restoring the smile line','Smile design','Matching the shape, translucency and color of natural teeth.'],
  'ba-aesthetics-woman':['Whitening and veneers for front teeth','Porcelain veneers','Choosing a shade and shape to complement the lips and face.']
};
export const englishCases=BEFORE_AFTER_CASES.map(item=>{
  const [titleHe,categoryHe,summaryHe]=cases[item.id]||['Treatment example','AmroDent','Individual results vary.'];
  return {...item,titleHe,categoryHe,summaryHe,altHe:'Before and after treatment at AmroDent · '+titleHe};
});

const gallery: Record<string,[string,string]> = {
  'reception-wide':['Reception and waiting area','Our reception desk and glass-enclosed consultation room in the German Colony.'],
  'operatory-main':['Treatment room and digital scanner','An intraoral scanner in the main treatment room overlooking the neighborhood.'],
  'consultation-glass':['Consultation room','A quiet space with acoustic glass for private conversations about your care.'],
  'reception-lounge':['Waiting area','Seating and hot drinks before your visit.'],
  'digital-station':['Digital planning station','The team reviews scans and digital models here before treatment.'],
  'operatory-secondary':['Second treatment room','A bright treatment room for restorative dentistry and oral surgery.'],
  'consultation-view':['A view from the consultation room','Looking out from the consultation room into the clinic.'],
  'operatory-surgical':['Surgery and implant treatment room','A space equipped for dental implants, bone grafting and restorative care.'],
  'dr-amro-loupes':['Dr. Saadallah Amro','Dr. Amro wearing magnifying loupes for a closer view during treatment.']
};
export function englishGallery(item:GalleryMediaItem) {
  const [titleHe,captionHe]=gallery[item.id]||['AmroDent','Inside the clinic in Jerusalem.'];
  return {...item,titleHe,captionHe,altHe:titleHe+' at AmroDent in Jerusalem'};
}

const clips:Record<string,[string,string]>={
  'clinic-promo':['A tour of AmroDent','See our clinic, treatment rooms and digital planning equipment at 43 Emek Refaim Street in Jerusalem.'],
  'dental-implants':['Dental implants at AmroDent','Dr. Amro discusses bone assessment, 3D imaging and planning replacement teeth.'],
  'dr-amro-interview':['Meet Dr. Saadallah Amro','Dr. Amro discusses the first examination, comparing options and helping patients feel at ease.'],
  'doctor-video-additional':['A conversation with Dr. Amro','Dr. Amro explains his approach to dental care.'],
  'testimonial-ofir-biton':['A patient’s story','One patient describes the experience of visiting the clinic and going through restorative treatment.']
};
export function englishClip(clip:VideoMediaItem){
  const [title,descriptionHe]=clips[clip.id]||['AmroDent','A video from our clinic in Jerusalem.'];
  return {...clip,titleHe:title+' (Hebrew)',descriptionHe,subtitleHe:'Original video in Hebrew',consentNoteHe:'Patient videos require prior written consent.'};
}
