// Read only the clinic's selected form tab from the current authenticated Sheets batch.
// Answers are a transient overlay. They never enter staff notes, exports or the saved CRM snapshot.
export function sheetPreferences(tabs,contacts,{phone,validName}){
 const title=process.env.CRM_META_SHEET_TITLE,form=process.env.META_LEAD_FORM_ID;
 if(!title||!form)return null;
 const tab=tabs.find(r=>r.range?.split('!')[0].replace(/^'|'$/g,'').replace(/''/g,"'")===title);
 const [header,...rows]=tab?.values||[];
 const fields=['form_id','created_time','full_name','phone_number','visit_intent','callback_time'];
 const h=(header||[]).map(x=>String(x).toLowerCase().trim());
 if(!fields.every(x=>h.indexOf(x)!==-1&&h.indexOf(x)===h.lastIndexOf(x)))return {ready:false,answers:[]};
 const owners=new Map(contacts.map(x=>[phone(x.phone),x.id]));
 const latest=new Map();
 for(const row of rows){
  const value=k=>String(row[h.indexOf(k)]??'').trim();
  if(value('form_id').replace(/^f:/i,'')!==form)continue;
  const name=value('full_name'),id=owners.get(phone(value('phone_number')));
  if(!id||!validName(name)||/test lead|dummy data|placeholder|sample|בדיקה|اختبار|^(?:test|טסט|تجربة)(?:\s|$)/i.test(name))continue;
  const when=Date.parse(value('created_time'));
  if(!Number.isFinite(when)||latest.get(id)?.when>when)continue;
  // Accept only the fixed choice labels used by the form, including Meta's underscore format.
  const choice=k=>value(k).replace(/[_\s,،]+/g,' ').trim();
  const visit=['כן אשמח לתאם פגישה','אשמח לשיחה לפני קביעת תור','המיקום לא מתאים לי'].indexOf(choice('visit_intent'))+1;
  const callback=['בבוקר','בצהריים','בערב'].indexOf(choice('callback_time'))+1;
  latest.set(id,{id,visit,callback,when});
 }
 return {ready:true,answers:[...latest.values()].filter(r=>r.visit||r.callback).map(({id,visit,callback})=>({id,visit,callback}))};
}
