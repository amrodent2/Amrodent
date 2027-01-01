import {intakeDay, smileAttribution} from './lead-attribution.js';

// This view belongs only in the authenticated full-state response. The append-only
// website sheet keeps the events, while the CRM snapshot keeps one contact per phone.
export function smileHistory(tabs, leads, {phone, date, headerKey, validName}) {
  const tab = tabs.find(t => /^(?:'Website Leads'|Website Leads)!/.test(t.range));
  const [headers, ...rows] = tab?.values || [];
  if (!Array.isArray(headers)) return [];
  const fields = headers.map(headerKey);
  const required = ['id', 'date', 'name', 'phone', 'campaign'];
  if (required.some(k => !fields.includes(k) || fields.indexOf(k) !== fields.lastIndexOf(k))) return [];
  const [idCol, dateCol, nameCol, phoneCol, campaignCol] = required.map(k => fields.indexOf(k));
  const contacts = new Map(leads.map(lead => [phone(lead.phone), String(lead.id ?? '')]));
  const seen = new Set(), events = [];

  // The sheet sometimes has only the calendar date. Reverse append order resolves
  // ties, including two different ad submissions by the same contact on one day.
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    if (!Array.isArray(row)) continue;
    const ref = String(row[idCol] ?? '').trim();
    if (!/^AMD-[A-F0-9]{8,56}$/.test(ref) || seen.has(ref)) continue;
    const tag = smileAttribution(String(row[campaignCol] ?? '').trim());
    if (!tag) continue;
    const p = phone(row[phoneCol]), leadId = contacts.get(p);
    if (!p || !leadId) continue;
    const name = String(row[nameCol] ?? '').trim();
    if (!validName(name) || /test lead|dummy data|placeholder|sample|בדיקה|اختبار|^(?:test|טסט|تجربة|تست)(?:\s|$)/i.test(name) ||
        /^(?:amro\s*dent|name|שם|اسم)$/i.test(name)) continue;
    const stamp = row[dateCol], day = intakeDay(stamp, date(stamp));
    if (!day) continue;
    seen.add(ref);
    events.push({
      // A shared number can have multiple names. Display the submitted name
      // in the owner-only history without changing the original contact.
      leadId, ref, day, submittedName:name.slice(0,120),
      campaign: tag.campaign || '', adset: tag.adset || '', ad: tag.ad || '',
      source: tag.source || '', adName: tag.adName || '', campaignName: tag.campaignName || ''
    });
  }
  return events.sort((a, b) => b.day.localeCompare(a.day));
}
