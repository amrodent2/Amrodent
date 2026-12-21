'use strict';
const form=document.getElementById('login');
form.addEventListener('submit',async e=>{
 e.preventDefault();const button=form.querySelector('button');const result=document.getElementById('result');button.disabled=true;result.textContent='جارٍ التحقق…';
 try{
  const fields=new FormData(form);
  const r=await fetch('/crm/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:fields.get('username'),password:fields.get('password')}),cache:'no-store'});
  if(r.ok){window.location.replace('/crm/');return}
  result.textContent=r.status===429?'محاولات كثيرة. حاول لاحقًا.':'بيانات الدخول غير صحيحة أو النظام غير متاح.';
 }catch{result.textContent='تعذر الاتصال. حاول مرة أخرى.'}
 finally{button.disabled=false;document.getElementById('password').value='';}
});
