// Network-only worker: never cache patient records, HTML or API responses.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===self.location.origin)e.respondWith(fetch(e.request,{cache:'no-store'}))});

// Notification click opens the private CRM; no patient details are stored in the notification.
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const url=new URL('/crm-full/#alerts',self.location.origin).href;const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const client of windows){if(new URL(client.url).origin===self.location.origin&&new URL(client.url).pathname.startsWith('/crm-full')){try{await client.navigate(url);await client.focus();return}catch{}}}await self.clients.openWindow(url)})())});

self.addEventListener('push',event=>{
 let type;
 try{type=event.data.json().type}catch{}
 const test=type==='test';
 event.waitUntil(self.registration.showNotification('AmroDent CRM',{
  body:test?'إشعار تجريبي من العيادة':'وصل طلب جديد من موقع العيادة',
  icon:'/media/amrodent-logo.png?v=2',
  data:{route:'/crm-full/#alerts'}
 }));
});
