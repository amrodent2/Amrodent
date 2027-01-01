import {readMetaPreference, saveMetaPreference} from './lib/metaPageView';
import {captureUtmParams, getStoredUtmParams} from './lib/analytics';
import {CALLBACK_WINDOWS, VERIFIED_TREATMENT_OPTIONS} from './config/siteConfig';

// All content and navigation are static. Only these interactions need JS.
captureUtmParams();
const menu = document.querySelector<HTMLDetailsElement>('.menu')!;
menu.addEventListener('click', e => {
  if ((e.target as Element).closest('a')) menu.open = false;
});
document.addEventListener('click', e => {
  if(menu.open && !menu.contains(e.target as Node)) menu.open = false;
});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && menu.open){menu.open=false;menu.querySelector('summary')?.focus();}
});

const estimate = document.querySelector('#estimate');
if(estimate){
  const boxes = Array.from(estimate.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));
  const questions = estimate.querySelectorAll('li');
  const reset = estimate.querySelector<HTMLButtonElement>('#clear-estimate')!;
  const render = () => {
    boxes.forEach((box,i)=>{questions[i].hidden=box.checked;});
    const n=boxes.filter(box=>!box.checked).length;
    estimate.querySelector('#remaining')!.textContent=n ? n+(n===1?' question':' questions')+' to ask':'Review complete';
    estimate.querySelector<HTMLElement>('#complete')!.hidden = n!==0;
  };
  reset.hidden=false;
  reset.addEventListener('click',()=>{boxes.forEach(box=>{box.checked=false;});render();});
  estimate.addEventListener('change',render);
  window.addEventListener('pageshow',render);
  render();
}

const preference = document.querySelector('#preference-status');
if(preference){
  function display(){
    const state=readMetaPreference();
    document.getElementById('preference-actions')!.hidden=state==='unavailable';
    preference!.textContent={
      unavailable:'Measurement is unavailable or disabled by your browser.',
      granted:'You allow measurement on the Hebrew home page.',
      denied:'You have declined measurement.',
      unset:'Measurement is off unless you opt in.'
    }[state];
  }
  document.querySelector('#allow')!.addEventListener('click',()=>{saveMetaPreference('granted');display();});
  document.querySelector('#decline')!.addEventListener('click',()=>{saveMetaPreference('denied');display();});
  window.addEventListener('pageshow',display);
  display();
}

const form=document.querySelector<HTMLFormElement>('#callback')!;
const result=document.getElementById('result')!;
const submit=form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const message=(text:string)=>{result.textContent=text;result.focus();};
const problem='We could not confirm your request. Please call +972 2 651 0251 or contact us on WhatsApp.';
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(submit.disabled)return;
  const fields=new FormData(form);
  const get=(key:string)=>String(fields.get(key)||'').trim();
  const phone=get('phone').replace(/[\s().-]/g,'').replace(/^00972/,'+972').replace(/^972/,'+972').replace(/^\+9720?/,'0');
  if(get('fullName').length<2||!/\p{L}/u.test(get('fullName')))return message('Please enter your full name.');
  if(!/^0[2-9]\d{7,8}$/.test(phone)||/^0(\d)\1+$/.test(phone))
    return message('Enter an Israeli number starting with 0 or +972. For an international number, please contact us on WhatsApp or call +972 2 651 0251.');
  if(!fields.has('consent'))return message('Please confirm your permission to call.');
  submit.disabled=true;
  submit.textContent='Sending…';
  result.textContent='';
  try{
    const response=await fetch(form.action,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        fullName:get('fullName'),phone,city:get('city'),consent:true,website_url:get('website_url'),
        sourcePage:window.location.pathname,utm:getStoredUtmParams(),
        treatment:VERIFIED_TREATMENT_OPTIONS[Number(get('treatment'))],
        callbackWindow:CALLBACK_WINDOWS[Number(get('callbackWindow'))]
      })
    });
    const data=await response.json();
    if(response.ok && data?.ok===true){
      form.reset();
      form.hidden=true;
      message('We received your request. We’ll call during clinic hours to arrange a visit. Your appointment is not confirmed yet.'+(data.referenceId?' Reference '+data.referenceId:''));
    }else message(response.status===429?'Too many requests. Please call +972 2 651 0251 or try again later.':problem);
  }catch{message(problem);}
  finally{submit.disabled=false;submit.textContent='Request my call';}
});
form.hidden=false;
