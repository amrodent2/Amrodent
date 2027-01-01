// Keep IDs as strings. Google Sheets rounds long unprefixed numbers.
// The existing intake bridge persists only utm_campaign (120 characters).
const idPattern = /^[1-9]\d{10,21}$/;
const sourcePattern = /^(fb|ig|an|msg|facebook|instagram|messenger|audience_network|threads|th|meta)$/;
const websitePattern = /^meta:v1:([1-9]\d{10,21}):([1-9]\d{10,21}):([1-9]\d{10,21}):(fb|ig|an|msg|facebook|instagram|messenger|audience_network|threads|th|meta)$/;

// The short URL belongs only to this creative. Prefer the actual dynamic Meta
// ad on tagged clicks. No attribution by referrer, fbclid, phone or time alone.
const maya = {
  campaign:'52566587336858', adset:'52566587336658', ad:'52566587337058',
  campaignName:'AmroDent | ירושלים מחייכת | Post Engagement | 15km | 18–35 | HE',
  adName:'AmroDent | אתגר החיוך | Maya | AI | 9x16 | HE'
};
const smileId = v => typeof v === 'string' && idPattern.test(v) ? v : '';
const smileSource = v => sourcePattern.test(v)||['story','direct','share'].includes(v) ? v : 'direct';
const legacySmile = /^smile_jerusalem_(fb|ig|facebook|instagram|msg|messenger|an|audience_network|th|threads|meta|story|share|direct)$/;

function encodeSmile(utm, shortLink) {
  const src = smileSource(String(utm.utm_source||'').trim().toLowerCase());
  const paid = String(utm.utm_medium||'').toLowerCase()==='paid_social';
  const source = sourcePattern.test(src) ? src : 'meta';
  const direct = 'smile_jerusalem_'+src;
  if (src==='share' || (!paid && !shortLink)) return direct;
  let campaign=smileId(utm.utm_campaign), adset=smileId(utm.utm_term), ad=smileId(utm.utm_content);
  // Never attach another campaign's IDs to the known ad. A copied ad with its
  // own dynamic ID keeps that ID even if the original short URL was retained.
  if (ad===maya.ad || (shortLink && !ad)) {
    if ((campaign && campaign!==maya.campaign)||(adset && adset!==maya.adset)) return 'smile_jerusalem_'+source;
    ({campaign,adset,ad}=maya);
  }
  if (!ad) return direct;
  return ['smile','v1',campaign||'-',adset||'-',ad,source].join(':');
}

export function bridgeCampaign(utm,sourcePage='') {
  if (/^\/smile(?:\/maya)?\/?$/.test(sourcePage)) return encodeSmile(utm,/^\/smile\/maya\/?$/.test(sourcePage));
  const {utm_campaign: campaign, utm_term: adset, utm_content: ad} = utm;
  const source = String(utm.utm_source || '').toLowerCase();
  if (utm.utm_medium?.toLowerCase() === 'paid_social' && sourcePattern.test(source) &&
      [campaign, adset, ad].every(x => typeof x === 'string' && idPattern.test(x))) {
    return ['meta','v1',campaign,adset,ad,source].join(':');
  }
  return websitePattern.test(campaign) || /^smile:v1:/.test(campaign) ? '' : campaign;
}

// Only complete tuples enter the existing campaign/ad set/ad aggregates.
export function websiteAttribution(value) {
  const m = String(value || '').trim().replace(/^smile:v1:/,'meta:v1:').match(websitePattern);
  return m ? {campaign:m[1], adset:m[2], ad:m[3], source:m[4]} : null;
}

// The private contact history also keeps direct, shared and partial visits.
export function smileAttribution(value) {
  const text=String(value||'').trim();
  const old=text.match(legacySmile);
  if(old)return {source:old[1]};
  const tag=websiteAttribution(text);
  if(tag && (text.startsWith('smile:v1:')||tag.campaign===maya.campaign)){
    if(tag.campaign===maya.campaign)tag.campaignName=maya.campaignName;
    if(tag.ad===maya.ad && tag.campaign===maya.campaign && tag.adset===maya.adset)tag.adName=maya.adName;
    return tag;
  }
  const parts=text.split(':');
  if(parts.length!==6||parts[0]!=='smile'||parts[1]!=='v1')return null;
  const [,,campaign,adset,ad,source]=parts;
  if(!sourcePattern.test(source)||!smileId(ad)||
      ![campaign,adset].every(x=>x==='-'||smileId(x)))return null;
  return {campaign:smileId(campaign),adset:smileId(adset),ad,source};
}

const localDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jerusalem', year:'numeric', month:'2-digit', day:'2-digit',
});
export function intakeDay(value, fallback) {
  const input = String(value || '').trim();
  if (!fallback || !/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d.*(?:Z|[+-]\d\d:?\d\d)$/i.test(input)) return fallback;
  const time = Date.parse(input);
  return Number.isFinite(time) ? localDay.format(time) : fallback;
}

function metaId(value, ...prefixes) {
  const raw = String(value ?? '').trim();
  const prefix = prefixes.find(p => raw.startsWith(p));
  const digits = prefix ? raw.slice(prefix.length) : raw;
  return idPattern.test(digits) ? digits : '';
}

// A receipt measures a submission, even from a returning contact. The separate
// first-touch funnel attributes a phone (and eligible follow-ups) only once.
// Both are computed on an authenticated read, never copied into CRM state.
export function intakeReport(main, leads, {phone, date, headerKey, validName}) {
  const labels = Object.create(null);
  const contacts = new Map(leads.map(x => [phone(x.phone),x]));
  const first = new Map(), receipts = new Map(), seen = new Set();
  let websiteFeed = false, metaFeeds = 0;
  const configuredForm = process.env.META_LEAD_FORM_ID;
  let lastFormTest = null;
  const formTests = {implants:null, aligners:null};
  for (const tab of main) {
    const title = tab.range.split('!')[0].replace(/^'|'$/g,'').replace(/''/g,"'");
    const website = title === 'Website Leads';
    if (!website && /^Archive \d+$/.test(title)) continue;
    const [header,...rows] = tab.values || [];
    if (!header || (!website && ['Leads','CRM Follow-up'].includes(title))) continue;
    const columns = new Map(header.map((v,i) => [headerKey(v),i]));
    if (!website) {
      for (const [canonical, aliases] of Object.entries({
        'id':['lead id','מזהה ליד','معرف العميل المحتمل'],
        'created time':['created at','זמן יצירה','תאריך יצירה','وقت الإنشاء','وقت الانشاء'],
        'full name':['name','fullname','first name','שם פרטי','שם מלא','שם','שם פרטי ושם משפחה','الاسم الكامل','الاسم الأول','الاسم الاول','الاسم','اسم','الاسم الشخصي'],
        'phone number':['phone','telephone','mobile','mobile number','מספר טלפון','טלפון','טלפון נייד','מספר טלפון נייד','נייד','رقم الهاتف','رقم الجوال','الهاتف','رقم الموبايل','رقم الهاتف المحمول'],
        'ad id':['מזהה מודעה','معرف الإعلان'],'campaign id':['מזהה קמפיין','معرف الحملة'],
        'adset id':['מזהה סדרת מודעות','معرف المجموعة الإعلانية'],'is organic':['אורגני','عضوي']
      })) {
        if (!columns.has(canonical)) { const match = aliases.find(k => columns.has(k)); if (match) columns.set(canonical,columns.get(match)); }
      }
    }
    const required = website ? ['id','date','name','phone','campaign'] :
      ['id','created time','full name','phone number'];
    if (!required.every(k => columns.has(k))) continue;
    if (website) websiteFeed = true;
    else metaFeeds++;
    for (const row of rows) {
      const get = k => String(row[columns.get(k)] ?? '').trim();
      // A test receipt belongs only in the owner's diagnostics. Never materialize
      // a contact, count a conversion or return any part of the submitted form.
      if (!website && /^<test lead: dummy data for (?:full_name|שם_מלא)>$/i.test(get('full name'))) {
        const stamp = get('created time');
        const form = metaId(get('form id'),'f:');
        const standard = /^<test lead: dummy data for full_name>$/i.test(get('full name')) &&
          /^<test lead: dummy data for callback_time>$/i.test(get('callback time'));
        const localized = get('full name') === '<test lead: dummy data for שם_מלא>' &&
          get('מתי נוח לכם שנחזור אליכם בימי הפעילות?') === '<test lead: dummy data for מתי_נוח_לכם_שנחזור_אליכם_בימי_הפעילות?>';
        if (form && metaId(get('id'),'l:') && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:?\d\d)$/.test(stamp)) {
          const ms = Date.parse(stamp);
          if (Number.isFinite(ms) && ms>0 && ms<=Date.now()+60000) {
            if (standard && form===configuredForm && (!lastFormTest || ms>lastFormTest)) lastFormTest=ms;
            // Only expose timestamps for the two approved forms, never row values or identifiers.
            const slot = form==='2988096548242623' && standard ? 'implants' :
              form==='1238284678528172' && localized ? 'aligners' : null;
            if (slot) {
              const iso = new Date(ms).toISOString();
              if (!formTests[slot] || iso>formTests[slot]) formTests[slot]=iso;
            }
          }
        }
        continue;
      }
      const key = phone(get(website ? 'phone' : 'phone number'));
      const name = get(website ? 'name' : 'full name');
      if (!key || !contacts.has(key) || !validName(name) ||
          /test lead|dummy data|placeholder|sample|בדיקה|اختبار|^(?:test|טסט|تجربة)(?:\s|$)/i.test(name) ||
          /^(?:amro\s*dent|name|שם|اسم)$/i.test(name)) continue;
      const when = get(website ? 'date' : 'created time');
      const originalDay = date(when), day = intakeDay(when,originalDay);
      if (!day) continue;
      let tag = null;
      const receipt = website ? get('id') : metaId(get('id'),'l:');
      if (website) {
        if (!/^AMD-[A-F0-9]{8,56}$/.test(receipt)) continue;
        tag = websiteAttribution(get('campaign'));
      } else {
        if (!receipt) continue;
        const campaign = metaId(get('campaign id'),'c:','campaign:');
        const ad = metaId(get('ad id'),'ag:','ad:');
        const adset = metaId(get('adset id'),'as:','adset:');
        if (/^(false|0)$/i.test(get('is organic')) && campaign && ad) tag = {campaign,adset,ad};
      }
      // Only fixed campaign metadata, never lead answers, belongs in the owner report.
      if (!website && tag) {
        for (const [field, column] of [['ad','ad name'],['campaign','campaign name'],['adset','adset name']]) {
          const value=get(column).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
          if (tag[field] && value && value!==name && value.length<=160 &&
              !/^(?:null|undefined|n\/a)$|@|(?:\d[ .()+-]*){8}|test lead|dummy data/i.test(value)) labels[tag[field]]=value;
        }
      }
      const channel = website ? 'web' : 'form';
      const current = {day, originalDay, channel, campaign:tag?.campaign || '', ad:tag?.ad || '', adset:tag?.adset || ''};
      // The same form may be mirrored to multiple tabs. Never send individual
      // receipt IDs, timestamps, contact identifiers or free text to the report.
      if (!seen.has(receipt)) {
        seen.add(receipt);
        const {campaign,adset,ad} = current;
        const platform = String(website ? tag?.source || '' : get('platform')).toLowerCase();
        const source = ({fb:'fb',facebook:'fb',ig:'ig',instagram:'ig',threads:'th',th:'th',an:'an',audience_network:'an',msg:'msg',messenger:'msg'});
        const network = Object.hasOwn(source,platform) ? source[platform] : '';
        const group = [day,channel,campaign,adset,ad,network].join('|');
        if (!receipts.has(group)) receipts.set(group,{day,channel,campaign,adset,ad,network,total:0});
        receipts.get(group).total++;
      }
      const previous = first.get(key);
      if (!previous || day < previous.day) first.set(key,current);
      else if (day === previous.day && (previous.channel !== channel || previous.ad !== current.ad ||
          previous.campaign !== current.campaign || previous.adset !== current.adset)) {
        // Website rows may have only a date. A tie is not reliable evidence of a first touch.
        first.set(key, {day,originalDay,channel:'mixed',campaign:'',ad:'',adset:''});
      }
    }
  }
  const buckets = new Map();
  for (const [key,{day,originalDay,channel,campaign,ad,adset}] of first) {
    const contact = contacts.get(key);
    const group = [day,channel,campaign,adset,ad].join('|');
    if (!buckets.has(group)) buckets.set(group,{day,channel,campaign,adset,ad,total:0,matched:0,contacted:0,booked:0,arrived:0});
    const row = buckets.get(group);
    row.total++;
    // Don't credit a prior CRM contact's history to a new ad.
    if (!ad || ![day,originalDay].includes(date(contact.date))) continue;
    row.matched++;
    const arrived = contact.status === 'arrived' || contact.everArrived === true;
    const booked = arrived || contact.everBooked === true || ['booked','no_show'].includes(contact.status);
    if (booked || contact.everContacted === true || contact.status === 'contacted') row.contacted++;
    if (booked) row.booked++;
    if (arrived) row.arrived++;
  }
  return {websiteFeed,metaFeeds,labels,formTests,lastFormTest:lastFormTest ? new Date(lastFormTest).toISOString() : null,asOf:new Date().toISOString(),rows:[...buckets.values()],receipts:[...receipts.values()]};
}
