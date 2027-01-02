// Keys follow the clinic's numbered films so an edited cut can be traced to its source.
type Guide = {
  id: string;
  seconds: number;
  kind: 'explanation' | 'dialogue' | 'event';
  title: [string, string];
  summary: [string, string];
  existingSource?: string;
};

const opening: Guide = {
  id: 'opening', seconds: 40, kind: 'event',
  title: ['ערב הפתיחה של עמרודנט', 'Opening night at AmroDent'],
  summary: ['האורחים הראשונים, המפגשים וסיור במרפאה בעמק רפאים בירושלים.', 'Meet our first guests and take a look inside the clinic on Emek Refaim Street in Jerusalem.']
};
const graft: Guide = {
  id: '17', seconds: 17, kind: 'explanation',
  title: ['מה בעצם מרימים בהרמת סינוס?', 'What gets lifted in a sinus lift?'],
  summary: ['הדמיה קצרה מראה היכן נמצא קרום הסינוס ואיפה מוסיפים את חומר השתלת העצם.', 'An illustration shows the sinus membrane and where the graft material goes.']
};

export const videoGuides: Partial<Record<string, Guide>> = {
  '/': opening,
  '/about-dr-amro': opening,
  '/gallery-patient-stories': opening,
  '/dental-implants-jerusalem': {
    id: '41', seconds: 25, kind: 'dialogue',
    title: ['איך בוחרים את דגם השתל?', 'How do we choose an implant model?'],
    summary: ['שיחה על שתלי שטראומן ועל הקשר בין מיקום השן, מצב העצם ותכנון הכתר.', 'A conversation about Straumann implants, the position of the tooth, available bone and the planned crown.']
  },
  '/computer-guided-implants': {
    id: '1', seconds: 18, kind: 'explanation', existingSource: '/media/maya/implants.mp4',
    title: ['איך ייראה הכתר כשאחייך?', 'How will the crown look when I smile?'],
    summary: ['לפני ההשתלה, ד״ר עמרו מתכנן איתכם איך הכתר ישתלב לצד השיניים הסמוכות.', 'A look at how Dr. Amro plans the crown in relation to the surrounding teeth before placing an implant.']
  },
  '/full-mouth-rehabilitation-jerusalem': {
    id: '14', seconds: 17, kind: 'explanation',
    title: ['מה בודקים בזמן לעיסה?', 'How does your bite guide treatment?'],
    summary: ['הדמיה של מפגש השיניים בזמן הלעיסה והסבר על תכנון השיקום.', 'See how the upper and lower teeth meet when you chew and how that shapes the restoration plan.']
  },
  '/same-day-implants': {
    id: '13', seconds: 16, kind: 'explanation',
    title: ['איזו שן מקבלים ביום ההשתלה?', 'Which tooth do you get on implant day?'],
    summary: ['מתי אפשר לחבר כתר זמני, ומתי מגיע הזמן לכתר הקבוע?', 'When might a temporary crown be possible, and when does the final crown go on?']
  },
  '/all-on-4': {
    id: '18', seconds: 16, kind: 'explanation',
    title: ['איך ארבעה שתלים תומכים בגשר שלם?', 'How do four implants support a full arch?'],
    summary: ['הדמיה של גשר הנתמך בארבעה או בשישה שתלים בלסת אחת.', 'An illustrated comparison of a full arch supported by four or six implants.']
  },
  '/all-on-6': {
    id: '38', seconds: 23, kind: 'dialogue',
    title: ['למה לי הציעו שישה שתלים ולאחותי ארבעה?', 'Why six implants for me and four for my sister?'],
    summary: ['שיחה על כמות העצם, המיקום שלה ותכנון הגשר לכל מטופל.', 'A conversation about how bone distribution and bridge design can differ from person to person.']
  },
  '/single-tooth-implant': {
    id: '27', seconds: 30, kind: 'dialogue',
    title: ['חסרה שן אחת. למה בודקים עוד שתיים?', 'One tooth is missing. Why check two more?'],
    summary: ['מה אפשר ללמוד מהשיניים הסמוכות כששוקלים שתל או גשר?', 'See why the teeth on either side of a gap matter when comparing an implant with a bridge.']
  },
  '/bone-grafting': graft,
  '/open-sinus-lift': graft,
  '/closed-sinus-lift': {
    id: '52', seconds: 25, kind: 'dialogue',
    title: ['מה הקשר בין השיניים לסינוס?', 'What does the sinus have to do with my teeth?'],
    summary: ['מה אפשר לראות בצילום של הלסת העליונה כשמתכננים השתלה?', 'What can an image of the upper jaw tell you when planning an implant?']
  },
  '/implants-low-bone': {
    id: '16', seconds: 15, kind: 'explanation',
    title: ['מתי בודקים אפשרות לשתל קצר?', 'When might a short implant be an option?'],
    summary: ['הדמיה של האזור שמתחת לסינוס והסבר על הבדיקה של גובה העצם ורוחבה.', 'See the area below the sinus and how the dentist assesses bone height and width.']
  },
  '/digital-dentistry': {
    id: '5', seconds: 18, kind: 'explanation', existingSource: '/media/maya/scan.mp4',
    title: ['מה רואים בסריקה דיגיטלית?', 'What can you see on a digital scan?'],
    summary: ['מצטרפים לד״ר עמרו מול המסך ורואים את מודל השיניים מזוויות שונות.', 'Join Dr. Amro at the screen to see a digital model of the teeth from different angles.']
  },
  '/dental-anxiety': {
    id: '6', seconds: 18, kind: 'explanation', existingSource: '/media/maya/calm.mp4',
    title: ['איך מבקשים הפסקה כשהפה פתוח?', 'How do I ask for a break with my mouth open?'],
    summary: ['מבט על השיחה שלפני הבדיקה ועל בחירת סימן יד מוסכם לעצירה.', 'See how to agree on a hand signal with your dentist before the exam begins.']
  },
  '/clear-aligners': {
    id: '29', seconds: 30, kind: 'dialogue',
    title: ['מה קורה אחרי הקשתית האחרונה?', 'What comes after the last aligner?'],
    summary: ['שיחה על שמירת התוצאה ועל השאלות שכדאי לשאול עוד לפני תחילת היישור.', 'A conversation about retainers and questions to ask before starting aligner treatment.']
  },
  '/dental-veneers': {
    id: '45', seconds: 22, kind: 'dialogue',
    title: ['איך בוחרים גוון טבעי לציפויים?', 'How do you choose a natural shade for veneers?'],
    summary: ['איך מסתכלים על הגוון, על צורת השיניים ועל החיוך כולו בזמן הבחירה?', 'See how tooth shape, shade and the overall smile come into the decision.']
  },
  '/zirconia-crowns': {
    id: '32', seconds: 30, kind: 'dialogue',
    title: ['איך נראה כתר קדמי באור יום?', 'How does a front crown look in daylight?'],
    summary: ['שיחה על התאמת הגוון לשיניים הסמוכות ועל ההבדל בין תאורות שונות.', 'See why the shade of a front crown can look different as the light changes.']
  },
  '/emergency-dentist-jerusalem': {
    id: '31', seconds: 30, kind: 'dialogue',
    title: ['נשברה שן. מה אומרים בטלפון?', 'A tooth broke. What do I say when I call?'],
    summary: ['שיחת טלפון לדוגמה עם השאלות על מועד הפגיעה, השן שנשברה והתסמינים.', 'A sample call covers which tooth broke, when it happened and which symptoms to mention.']
  },
  '/dental-implant-prices': {
    id: '59', seconds: 26, kind: 'dialogue',
    title: ['האם הכתר כלול במחיר השתל?', 'Does the implant price include the crown?'],
    summary: ['עוברים על סעיפי ההצעה, מהשתל והמבנה ועד השן הזמנית וביקורות המעקב.', 'Walk through an estimate, from the implant and connector to the temporary tooth and follow-up visits.']
  },
  '/insurance-jerusalem': {
    id: '70', seconds: 17, kind: 'dialogue',
    title: ['מה הביטוח מכסה בפועל?', 'What does my dental insurance cover?'],
    summary: ['מה לשאול על הכיסוי לשתל ולכתר, על אישור מראש ועל ההשתתפות העצמית.', 'Questions to ask about implant and crown coverage, prior approval and out-of-pocket costs.']
  },
  '/contact': {
    id: '63', seconds: 23, kind: 'dialogue',
    title: ['איך מגיעים למרפאה בעמק רפאים?', 'How do I find the clinic on Emek Refaim?'],
    summary: ['עמק רפאים 43, כניסה ב׳, קומה 2. הצצה לדרך למרפאה ולמה שכדאי להביא לפגישה.', '43 Emek Refaim Street, entrance B, second floor. See where to go and what to bring.']
  },
  '/faq': {
    id: '58', seconds: 24, kind: 'dialogue',
    title: ['אפשר להגיע רק לבדיקה?', 'Can I come in just for a checkup?'],
    summary: ['שיחה על פגישה ראשונה ועל האפשרות לקחת את התוכנית הביתה ולחשוב עליה.', 'A conversation about a first visit and taking time to review a treatment plan at home.']
  },
  '/articles': {
    id: '54', seconds: 23, kind: 'dialogue',
    title: ['אילו שיניים אפשר לשמור?', 'Which teeth can we keep?'],
    summary: ['שאלה שכדאי לשאול לפני שיקום הפה, ומה בודקים כשחסרות כמה שיניים.', 'A question to bring to a consultation about full-mouth rehabilitation when several teeth are missing.']
  }
};

export function videoFiles(guide: Guide) {
  const path = '/media/guides/' + guide.id;
  return {
    src: guide.existingSource ?? path + '.mp4',
    poster: path + '.webp',
    he: path + '.he.vtt',
    en: path + '.en.vtt'
  };
}

export function guideSchema(slug: string, base: string, pageUrl: string, en = false) {
  const guide = videoGuides[slug];
  if (!guide) return [];
  const files = videoFiles(guide);
  return [{
    '@type': 'VideoObject', '@id': pageUrl + '#video-guide',
    isPartOf: {'@id': pageUrl + '#webpage'},
    publisher: {'@id': base + '/#clinic'},
    name: guide.title[en ? 1 : 0], description: guide.summary[en ? 1 : 0],
    thumbnailUrl: [base + files.poster], contentUrl: base + files.src,
    uploadDate: guide.existingSource ? '2027-01-01' : '2027-01-02',
    duration: 'PT' + guide.seconds + 'S', inLanguage: 'he-IL',
    caption: ['he', 'en']
  }];
}
