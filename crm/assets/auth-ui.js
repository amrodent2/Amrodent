'use strict';
document.getElementById('crmLogout')?.addEventListener('click',async()=>{
 if(!confirm('تسجيل الخروج؟ تأكد أن آخر التعديلات تم حفظها.'))return;
 try{
  const r=await fetch('/crm/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',cache:'no-store'});
  if(!r.ok)throw Error();
  window.location.replace('/crm/');
 }catch{alert('تعذر تسجيل الخروج. حاول مرة أخرى.');}
});
