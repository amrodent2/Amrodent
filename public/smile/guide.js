// No network, no photo uploads. Users can trace visible enamel when automatic
// positioning fails. The highlighted mask never displays the simulation.
import {fromSelection} from './engine.js?v=4';
const el = id => document.getElementById(id);
const view=el('mark'),ctx=view.getContext('2d'),next=el('next'),hint=el('how'),size=el('size');
let clean;
export function cleanGuide(){ clean?.(); clean=undefined; }
export function guide(original,done,reason) {
  cleanGuide();
  const W=original.width,H=original.height;
  let rect,zoom=false,drawing=null,lines=[],mask=document.createElement('canvas');
  mask.width=W;mask.height=H;
  const brush=mask.getContext('2d',{willReadFrequently:true});
  const events=new AbortController();
  function on(target,event,handle){ target.addEventListener(event,handle,{signal:events.signal}); }
  function refresh(){
    const [x,y,w,h]=rect;
    ctx.drawImage(original,x,y,w,h,0,0,view.width,view.height);
    if(zoom){
      ctx.globalAlpha=.52;
      ctx.drawImage(mask,x,y,w,h,0,0,view.width,view.height);
      ctx.globalAlpha=1;
    }
    next.disabled=!lines.length||!!drawing;
    el('undo').disabled=!lines.length;
  }
  function show(rectangle){
    rect=rectangle;
    view.width=rect[2];view.height=rect[3];
    el('markTools').hidden=next.hidden=!zoom;
    el('note').textContent=zoom?'הסימון הכחול מראה היכן תתבצע ההבהרה.':'התמונה נשארת במכשיר. אפשר גם לבחור סלפי אחר.';
    hint.textContent=zoom?'העבירו אצבע על השיניים בלבד, בלי לגעת בשפתיים.':'געו במרכז השיניים כדי להגדיל את החיוך.';
    el('guideTitle').textContent=zoom?'סמנו את השיניים':'איפה החיוך?';
    refresh();
  }
  function full(){
    drawing=null; zoom=false; lines=[];
    brush.clearRect(0,0,W,H);
    el('why').textContent=reason;size.value=8;
    show([0,0,W,H]);
  }
  function position(e){
    const box=view.getBoundingClientRect();
    return [rect[0]+(e.clientX-box.left)/box.width*rect[2],rect[1]+(e.clientY-box.top)/box.height*rect[3]];
  }
  function stroke(line,a,b) {
    brush.strokeStyle='#03d9ff';brush.lineCap='round';brush.lineWidth=line.d;
    brush.beginPath();brush.moveTo(...a);brush.lineTo(...b);brush.stroke();
  }
  function append(e){
    const p=position(e),last=drawing.points.at(-1)||[p[0]-.01,p[1]];
    if (p[0]<rect[0]||p[1]<rect[1]||p[0]>rect[0]+rect[2]||p[1]>rect[1]+rect[3]) return;
    stroke(drawing,last,p);drawing.points.push(p);refresh();
  }
  on(view,'pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || drawing) return;
    if (!zoom) {
      const [x,y]=position(e);
      const w=Math.round(Math.min(W*.65,Math.min(W,H)*.51)),h=Math.min(H,Math.round(w*.58));
      zoom=true;
      el('why').textContent='סימון ידני';
      show([Math.round(Math.min(W-w,Math.max(0,x-w/2))),Math.round(Math.min(H-h,Math.max(0,y-h/2))),w,h]);
      return;
    }
    view.setPointerCapture(e.pointerId);
    drawing={id:e.pointerId,points:[],d:Math.max(2,rect[2]*size.value/100)};
    append(e);
  });
  on(view,'pointermove',e=>{if(drawing?.id===e.pointerId)append(e);});
  function finish(e){
    if(drawing?.id!==e.pointerId)return;
    if(drawing.points.length)lines.push(drawing);
    drawing=null;refresh();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(view,type,finish);
  on(el('recenter'),'click',full);
  on(el('undo'),'click',()=>{
    if(drawing)return;
    lines.pop();brush.clearRect(0,0,W,H);
    for(const l of lines)l.points.forEach((p,i)=>stroke(l,l.points[i-1]||[p[0]-.01,p[1]],p));
    refresh();
  });
  on(next,'click',()=>{
    if(!lines.length||drawing)return;
    let result;
    try{result=fromSelection(original,rect,brush);}
    catch{hint.textContent='סמנו שטח גדול יותר על השיניים או בחרו תמונה ברורה יותר.';return;}
    cleanGuide();done(result);
  });
  clean=()=>{events.abort();view.width=view.height=mask.width=mask.height=0;lines=[];};
  full();
}
