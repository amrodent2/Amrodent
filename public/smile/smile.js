import {analyze} from './engine.js?v=4';
import {guide,cleanGuide} from './guide.js?v=4';

const el = id => document.getElementById(id);
const form=el('lead'), picture=el('picture'), logo=el('logo'), file=el('file');
const upload=el('select'), save=el('save'), compare=el('compare');
const tones=el('tones'), thumb=el('thumb'), send=el('submit');
const polish=el('polish');
const introHint=el('hint').textContent;
const shareURL='https://www.amrodent.co.il/smile/?utm_source=share';
const shade=()=>Number(tones.querySelector(':checked').value);
let original, simulation, confirmed=false, busy=false, generation=0, exported='', frame=0;
let signal;
const canv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function announce(text, focus=false){
  el('status').textContent=text;
  if(focus){ el('status').focus();el('status').scrollIntoView({block:'center'}); }
}
function step(id) {
  for(const item of ['intro','guide','details','result']) el(item).hidden=item!==id;
  announce('');
  if(id==='details') send.before(el('status'));else document.querySelector('main').append(el('status'));
  el(id).querySelector('h1,h2').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function clearExport(){
  frame++;
  if(exported) URL.revokeObjectURL(exported);
  exported='';
  save.hidden=true;
  save.removeAttribute('href');
}
// The intro shades preview only the illustration. Each new selfie opens
// in the natural finish, then all adjustments belong to the visitor.
function setDefaults(){
  tones.querySelector('input[value="2"]').checked=true;
  document.body.dataset.tone='2';
  polish.checked=true;
}
function reset(){
  generation++;
  cleanGuide();
  signal?.abort();
  clearIssues();
  for(const id of ['name','mobile','consent'])el(id).disabled=false;
  confirmed=busy=false;
  clearExport();
  if(original) original.width=original.height=0;
  simulation=original=null;
  picture.width=picture.height=0;
  thumb.getContext('2d').clearRect(0,0,104,104);
  form.reset();
  file.value='';
  send.disabled=upload.disabled=el('details').querySelector('.reset').disabled=false;
  el('copy').hidden=true;
  el('mount').append(tones);
  setDefaults();
  el('hint').textContent=introHint;
  step('intro');
}
for(const b of document.querySelectorAll('.reset')) b.onclick=reset;
window.addEventListener('pagehide',reset);
upload.onclick=()=>file.click();
file.onchange=async()=>{
  const image=file.files[0];
  file.value='';
  if(!image || busy) return;
  if(image.size>24*1024*1024 || !(/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(image.type)||(!image.type&&/\.(jpe?g|png|webp|heic|heif|avif)$/i.test(image.name)))){
    return announce('בחרו תמונת סלפי בפורמט JPG או PNG בגודל של עד 24MB.',true);
  }
  busy=upload.disabled=true;
  const run=++generation;
  const url=URL.createObjectURL(image);
  const input=new Image();
  input.src=url;
  const label=upload.querySelector('span');
  label.textContent='מזהים את החיוך…';
  announce('הבדיקה מתבצעת במכשיר שלכם. בפתיחה הראשונה זה עשוי לקחת כמה שניות.');
  try{
    await Promise.all([input.decode(),logo.decode()]);
    if(run!==generation)return;
    const w=input.naturalWidth,h=input.naturalHeight;
    if(!w||!h||Math.max(w/h,h/w)>2.5 || Math.min(w,h)<220){
      throw new Error('בחרו סלפי ברור בגודל רגיל, ללא חיתוך של הפנים.');
    }
    const scale=Math.min(1,1440/Math.max(w,h));
    original=canv(Math.round(w*scale),Math.round(h*scale));
    const ctx=original.getContext('2d',{alpha:false,willReadFrequently:true});
    ctx.fillStyle='#fff';ctx.fillRect(0,0,original.width,original.height);
    ctx.drawImage(input,0,0,original.width,original.height);
    const ready=prepared=>{
      if(run!==generation)return;
      simulation=prepared;
      el('polishText').textContent=prepared.face?'ריכוך עדין של העור ואיזון גוון השיניים':'איזון גוון השיניים באזור שסומן';
      const d=Math.min(original.width,original.height);
      thumb.getContext('2d').drawImage(original,(original.width-d)/2,(original.height-d)/2,d,d,0,0,104,104);
      el('recognized').textContent=simulation.manual?'אזור ההבהרה סומן':'זיהינו את החיוך שלכם';
      step('details');
    };
    try{ready(await analyze(original));}
    catch(issue){
      if(run!==generation)return;
      if(!issue.guide)throw issue;
      guide(original,ready,issue.message);
      step('guide');
    }
  }catch(e){
    if(run===generation){
      reset();
      announce(/^[א-ת]/.test(e.message)?e.message:'התמונה לא נפתחה. נסו תמונת JPG או PNG בדפדפן מעודכן.',true);
    }
  }finally{
    URL.revokeObjectURL(url);
    label.textContent='בחירת סלפי';
    if(run===generation) busy=upload.disabled=false;
  }
};

function attribution(){
  const query=new URLSearchParams(location.search);
  const src=(query.get('utm_source')||'').toLowerCase();
  const utm_source=['fb','ig','facebook','instagram','share','story'].includes(src)?src:'direct';
  const utm={utm_source,utm_medium:'social',utm_campaign:'smile_jerusalem_'+utm_source};
  if(query.get('utm_medium')==='paid_social'){
    utm.utm_medium='paid_social';
    for(const key of ['utm_campaign','utm_term','utm_content']){
      const val=query.get(key);
      if(/^\d{11,22}$/.test(val))utm[key]=val;
    }
  }
  return utm;
}
function clearIssues(){
  for(const id of ['name','mobile','consent']){
    el(id).removeAttribute('aria-invalid');
    el(id+'Msg').textContent='';
  }
  announce('');
}
function errorAt(id,msg){
  el(id+'Msg').textContent=msg;
  el(id).setAttribute('aria-invalid','true');
  el(id).focus({preventScroll:true});
  el(id).scrollIntoView({block:'center'});
}
const clean=v=>v.normalize('NFKC').replace(/[\u061C\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').trim();
function mobileNumber(value){
  let n=clean(value).replace(/[٠-٩۰-۹]/g,digit=>String(digit.charCodeAt(0)&15))
    .replace(/[\s().\-\u05be\u2010-\u2015\u2212]/g,'')
    .replace(/^(?:00972|\+?972)0?/,'0');
  if(/^5\d{8}$/.test(n))n='0'+n;
  return n;
}
form.noValidate=true;
form.oninput=clearIssues;
form.onsubmit=async event=>{
  event.preventDefault();
  if(!simulation||busy||confirmed)return;
  clearIssues();
  const fullName=clean(el('name').value).replace(/\s+/g,' ');
  const phone=mobileNumber(el('mobile').value);
  if(!/^\p{L}[\p{L}\p{M}'"‘’״׳. \u05be\u2010-\u2015-]{1,99}$/u.test(fullName)){
    return errorAt('name','הקלידו שם באותיות, לפחות שני תווים.');
  }
  if(!/^05\d{8}$/.test(phone)){
    return errorAt('mobile','הקלידו מספר נייד של 10 ספרות המתחיל ב־05 או מספר עם קידומת ‎+972.');
  }
  if(!el('consent').checked){
    return errorAt('consent','כדי להמשיך, יש לקרוא את ההסכמה ולסמן את התיבה.');
  }
  const run=generation;
  busy=send.disabled=true;
  for(const id of ['name','mobile','consent'])el(id).disabled=true;
  el('details').querySelector('.reset').disabled=true;
  send.textContent='שולחים את הפרטים…';
  send.scrollIntoView({block:'center'});
  const ac=signal=new AbortController();
  const timer=setTimeout(()=>ac.abort(),30000);
  const wait=setTimeout(()=>{if(run===generation)send.textContent='ממתינים לאישור מהמרפאה…';},3800);
  let status=0;
  try{
    // Only the contact form crosses the network. Never send the image, landmarks or shade.
    const response=await fetch('/api/crm?action=website-lead',{
      method:'POST',mode:'same-origin',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'strict-origin',
      headers:{'Content-Type':'application/json'},signal:ac.signal,
      body:JSON.stringify({fullName,phone,consent:true,sourcePage:'/smile/',utm:attribution()})
    });
    status=response.status;
    const receipt=await response.json();
    if(run!==generation)return;
    if(!response.ok||receipt.ok!==true||!/^AMD-[A-F0-9]{24}$/.test(receipt.referenceId))throw new Error();
    confirmed=true;
  }catch{
    if(run!==generation)return;
    const message={
      400:'בדקו את השם, מספר הנייד ותיבת ההסכמה.',
      403:'לא ניתן לשלוח מהדפדפן הזה. פתחו את הקישור ב־Safari או ב־Chrome.',
      429:'בוצעו כמה ניסיונות. נסו שוב בעוד 10 דקות, בלי לסגור את הדף.',
      502:'עדיין לא התקבל אישור מהמרפאה. התמונה נשארה כאן. אפשר לנסות שוב מאוחר יותר.',
      503:'שירות הפניות אינו זמין כרגע. נסו שוב בעוד כמה דקות.'
    };
    announce(message[status]||'אישור הקליטה לא הגיע. בדקו את החיבור ונסו שוב בלי לבחור תמונה מחדש.',true);
    return;
  }finally{
    clearTimeout(timer);clearTimeout(wait);
    if(run===generation){
      busy=send.disabled=false;
      for(const id of ['name','mobile','consent'])el(id).disabled=false;
      el('details').querySelector('.reset').disabled=false;
      send.textContent='שליחת הפרטים והצגת ההדמיה';
    }
  }
  form.reset();
  el('choices').append(tones);
  setDefaults();
  el('hint').textContent='נסו דרגת הבהרה אחרת';
  step('result');
  draw(false);
};

function draw(showOriginal){
  if(!confirmed||!simulation||!original||!logo.naturalWidth)return;
  clearExport();
  const token=frame;
  const {width:w,height:h}=original;
  const u=Math.min(w,h*1.36)/1000, bar=Math.round(121*u);
  picture.width=w;
  picture.height=h+bar;
  const c=picture.getContext('2d',{alpha:false});
  if(showOriginal)c.drawImage(original,0,0);
  else {
    try{simulation.render(c,shade(),polish.checked);}
    catch(error){
      if(!polish.checked)throw error;
      polish.checked=false;
      simulation.render(c,shade(),false);
      announce('הטאץ׳ העדין אינו זמין כרגע. הדמיית גוון השיניים נשמרה.');
    }
  }
  // Composite a real logo into the image pixels and a separate disclosure strip.
  c.save();
  c.translate(22*u,h-108*u);
  c.scale(u,u);
  c.fillStyle='rgba(255,249,239,.94)';
  c.beginPath();c.arc(44,44,44,0,Math.PI*2);c.fill();
  c.drawImage(logo,5,5,78,78);
  c.restore();
  c.fillStyle='#050e29';c.fillRect(0,h,w,bar);
  c.fillStyle='#e7ab7d';c.fillRect(0,h,w,2*u);
  c.direction='ltr';c.textAlign='left';
  c.fillStyle='#fff6eb';c.font='500 '+(52*u)+'px Georgia,serif';c.fillText('AmroDent',30*u,h+57*u);
  c.fillStyle='#efbe97';c.font=(28*u)+'px Arial';c.fillText('amrodent.co.il/smile',30*u,h+96*u);
  c.direction='rtl';c.textAlign='right';
  c.font='500 '+(38*u)+'px Heebo,Arial';c.fillStyle='#fff6eb';
  c.fillText(showOriginal?'התמונה המקורית':simulation.manual?'הדמיה בסימון ידני':'הדמיית AI בלבד',w-30*u,h+55*u);
  c.font=(28*u)+'px Heebo,Arial';c.fillStyle='#efbe97';
  c.fillText('ללא הבטחה לתוצאה טיפולית',w-30*u,h+94*u);
  compare.textContent=showOriginal?'חזרה להדמיה':'השוואה למקור';
  compare.setAttribute('aria-pressed',String(showOriginal));
  picture.setAttribute('aria-label',showOriginal?'הצילום המקורי':polish.checked?'הדמיית חיוך עם טאץ׳ עדין וסמל AmroDent':'הדמיית החיוך עם סמל AmroDent');
  el('saving').textContent='';
  if(showOriginal)return;
  picture.toBlob(blob=>{
    if(token!==frame||!confirmed)return;
    if(!blob){announce('השמירה אינה זמינה בדפדפן הזה.');return}
    exported=URL.createObjectURL(blob);
    save.href=exported;
    save.hidden=false;
  },'image/jpeg',.94);
}
compare.onclick=()=>draw(compare.getAttribute('aria-pressed')!=='true');
polish.onchange=()=>{if(confirmed)draw(false)};
tones.onchange=()=>{
  document.body.dataset.tone=String(shade());
  if(confirmed)draw(false);
};
save.onclick=()=>{el('saving').textContent='אם הקובץ נפתח בדפדפן, לחצו לחיצה ארוכה על התמונה כדי לשמור אותה.'};
el('share').onclick=async()=>{
  const data={title:'ירושלים מחייכת | AmroDent',text:'איזה גוון הייתם בוחרים? נסו הדמיית חיוך על הסלפי שלכם.',url:shareURL};
  try{
    if(navigator.share){await navigator.share(data);return;}
    await navigator.clipboard.writeText(shareURL);
    announce('הקישור הועתק ללא התמונה וללא פרטי הקשר.');
  }catch(e){
    if(e.name==='AbortError')return;
    el('copy').value=shareURL;el('copy').hidden=false;el('copy').select();
  }
};
