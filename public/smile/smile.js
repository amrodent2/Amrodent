import {analyze} from './engine.js';

const el = id => document.getElementById(id);
const form=el('lead'), picture=el('picture'), logo=el('logo'), file=el('file');
const upload=el('select'), save=el('save'), compare=el('compare');
const tones=el('tones'), thumb=el('thumb'), send=el('submit');
const shareURL='https://www.amrodent.co.il/smile/?utm_source=share';
const shade=()=>Number(tones.querySelector(':checked').value);
let original, simulation, confirmed=false, busy=false, generation=0, exported='', frame=0;
let signal;
const canv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function announce(text, focus=false){
  el('status').textContent=text;
  if(focus) el('status').focus();
}
function step(id) {
  for(const item of ['intro','details','result']) el(item).hidden=item!==id;
  announce('');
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
function reset(){
  generation++;
  signal?.abort();
  confirmed=busy=false;
  clearExport();
  if(original) original.width=original.height=0;
  simulation=original=null;
  picture.width=picture.height=0;
  thumb.getContext('2d').clearRect(0,0,104,104);
  form.reset();
  file.value='';
  send.disabled=upload.disabled=false;
  el('copy').hidden=true;
  el('mount').append(tones);
  el('hint').textContent='בחרו גוון להתחלה';
  step('intro');
}
for(const b of document.querySelectorAll('.reset')) b.onclick=reset;
window.addEventListener('pagehide',reset);
upload.onclick=()=>file.click();
file.onchange=async()=>{
  const image=file.files[0];
  file.value='';
  if(!image || busy) return;
  if(image.size>24*1024*1024 || !/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(image.type)){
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
    const prepared=await analyze(original);
    if(run!==generation)return;
    simulation=prepared;
    const d=Math.min(w,h);
    thumb.getContext('2d').drawImage(input,(w-d)/2,(h-d)/2,d,d,0,0,104,104);
    step('details');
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
form.onsubmit=async event=>{
  event.preventDefault();
  if(!simulation||busy||confirmed||!form.reportValidity())return;
  const fullName=el('name').value.trim();
  const phone=el('mobile').value.replace(/[\s().-]/g,'').replace(/^(?:00972|\+?972)0?/,'0');
  if(!/^\p{L}[\p{L}\p{M}'‘’״׳ .-]{1,99}$/u.test(fullName)){
    el('name').focus();return announce('אנא הזינו שם מלא באותיות.');
  }
  if(!/^05\d{8}$/.test(phone)){
    el('mobile').focus();return announce('אנא הזינו מספר נייד תקין של 10 ספרות.');
  }
  const run=generation;
  busy=send.disabled=true;
  el('details').querySelector('.reset').disabled=true;
  send.textContent='שולחים את הפנייה…';
  announce('');
  signal=new AbortController();
  const timer=setTimeout(()=>signal.abort(),35000);
  try{
    // Only the contact form crosses the network. No file name, pixels, face points or shade.
    const response=await fetch('/api/crm?action=website-lead',{
      method:'POST',mode:'same-origin',credentials:'omit',cache:'no-store',redirect:'error',
      headers:{'Content-Type':'application/json'},signal:signal.signal,
      body:JSON.stringify({fullName,phone,consent:el('consent').checked,sourcePage:'/smile/',utm:attribution()})
    });
    const receipt=await response.json();
    if(run!==generation)return;
    if(!response.ok||receipt.ok!==true||!/^AMD-[A-F0-9]{24}$/.test(receipt.referenceId))throw new Error();
    confirmed=true;
  }catch{
    if(run===generation)announce('לא התקבל אישור לקליטת הפנייה. בדקו את החיבור או חייגו 02-6510251. התמונה נשארה במכשיר.',true);
    return;
  }finally{
    clearTimeout(timer);
    busy=send.disabled=false;
    el('details').querySelector('.reset').disabled=false;
    send.textContent='שליחת הפרטים והצגת ההדמיה';
  }
  form.reset();
  el('choices').append(tones);
  el('hint').textContent='נסו דרגת הבהרה אחרת';
  step('result');
  draw(false);
};

function draw(showOriginal){
  if(!confirmed||!simulation||!original||!logo.naturalWidth)return;
  clearExport();
  const token=frame;
  const {width:w,height:h}=original;
  const scratch=canv(w,h), s=scratch.getContext('2d');
  if(showOriginal)s.drawImage(original,0,0);
  else simulation.render(s,shade());
  const u=Math.min(w,h*1.36)/1000, bar=Math.round(121*u);
  picture.width=w;
  picture.height=h+bar;
  const c=picture.getContext('2d',{alpha:false});
  c.drawImage(scratch,0,0);
  scratch.width=scratch.height=0;
  // Composite a real logo into the image pixels and a separate disclosure strip.
  c.save();
  c.translate(22*u,h-108*u);
  c.scale(u,u);
  c.fillStyle='rgba(255,249,239,.94)';
  c.beginPath();c.arc(44,44,44,0,Math.PI*2);c.fill();
  c.drawImage(logo,5,5,78,78);
  c.restore();
  c.fillStyle='#160e0a';c.fillRect(0,h,w,bar);
  c.fillStyle='#e7ab7d';c.fillRect(0,h,w,2*u);
  c.direction='ltr';c.textAlign='left';
  c.fillStyle='#fff6eb';c.font='500 '+(52*u)+'px Georgia,serif';c.fillText('AmroDent',30*u,h+57*u);
  c.fillStyle='#efbe97';c.font=(28*u)+'px Arial';c.fillText('amrodent.co.il/smile',30*u,h+96*u);
  c.direction='rtl';c.textAlign='right';
  c.font='500 '+(38*u)+'px Heebo,Arial';c.fillStyle='#fff6eb';
  c.fillText(showOriginal?'התמונה המקורית':'הדמיית AI בלבד',w-30*u,h+55*u);
  c.font=(28*u)+'px Heebo,Arial';c.fillStyle='#efbe97';
  c.fillText('ללא הבטחה לתוצאה טיפולית',w-30*u,h+94*u);
  compare.textContent=showOriginal?'חזרה להדמיה':'השוואה למקור';
  compare.setAttribute('aria-pressed',String(showOriginal));
  picture.setAttribute('aria-label',showOriginal?'הצילום המקורי':'הדמיית החיוך עם סמל AmroDent');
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
