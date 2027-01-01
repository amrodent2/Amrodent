// On-demand owner view. Spend remains in memory and the request body is always empty.
const crmCostIds=["52566511248658","52566511249658"];
let crmCostSnapshot=null,crmCostState="idle",crmCostTicket=0;
function clearCampaignCosts(){
 ++crmCostTicket;
 crmCostSnapshot=null;
 crmCostState="idle";
 document.getElementById("campaignCosts")?.remove();
}
function crmCostDate(iso){
 if(typeof iso!=="string"||!Number.isFinite(Date.parse(iso)))return "";
 return new Date(iso).toLocaleDateString("sv-SE",{timeZone:"Asia/Jerusalem"});
}
function crmCostRows(result,report,today){
 if(result?.accountId!=="2192206848014152"||result.currency!=="ILS"||
    !/^\d{4}-\d\d-\d\d$/.test(today)||result.until!==today||crmCostDate(result.asOf)!==today||
    result.since!==new Date(Date.parse(today+"T12:00:00Z")-29*86400000).toISOString().slice(0,10)||
    !Array.isArray(result.campaigns)||result.campaigns.length!==2||
    !crmCostIds.every(id=>result.campaigns.some(c=>c?.id===id)))return null;
 const covered=report?.qualityCoverage===true&&Number.isInteger(report.metaFeeds)&&report.metaFeeds>=2&&
  !report.partial&&crmCostDate(report.asOf)===today&&Array.isArray(report.rows);
 return crmCostIds.map(id=>{
  const raw=result.campaigns.find(c=>c.id===id).spend;
  const spend=result.partial===false&&Number.isFinite(raw)&&raw>=0?raw:null;
  let total=0,matched=0,booked=0,arrived=0,complete=covered;
  // rows contains one first attribution per number across the full history.
  // Never count raw receipts, website first touches or ambiguous same-day ties.
  if(covered)for(const r of report.rows){
   if(r?.channel!=="form"||r.campaign!==id)continue;
   if(!/^\d{4}-\d\d-\d\d$/.test(r.day)){complete=false;break}
   if(r.day<result.since||r.day>today)continue;
   if(!/^[1-9]\d{10,21}$/.test(r.ad)||![r.total,r.matched,r.booked,r.arrived].every(Number.isSafeInteger)||
      r.arrived<0||r.booked<r.arrived||r.matched<r.booked||r.total<r.matched){complete=false;break}
   total+=r.total;matched+=r.matched;booked+=r.booked;arrived+=r.arrived;
  }
  if(!complete||!Number.isSafeInteger(total))total=booked=arrived=null;
  else if(matched!==total)booked=arrived=null;
  const unit=n=>spend!==null&&n>0?spend/n:null;
  return {id,spend,total,booked,arrived,perRequest:unit(total),perBooking:unit(booked),perArrival:unit(arrived)};
 });
}
function campaignCostsPanel(){
 if(!hubAllowed())return "";
 const busy=crmCostState==="busy",data=crmCostSnapshot;
 const rows=data&&crmCostRows(data,intakeStats,day());
 const button=busy?tr("جارٍ جلب المصروف…","הוצאות בטעינה…"):tr("جلب المصروف من ميتا","טעינת הוצאות מ־Meta");
 let content="";
 if(rows){
  const money=n=>n===null?"—":'<bdi dir="ltr">₪ '+n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>';
  const clock=t=>new Date(t).toLocaleTimeString("en-GB",{timeZone:"Asia/Jerusalem",hour:"2-digit",minute:"2-digit"});
  content='<p class="hint"><bdi dir="ltr">'+esc(data.since)+' – '+esc(data.until)+'</bdi> · '+tr("قراءة ميتا","קריאת Meta")+' '+esc(clock(data.asOf))+
   (crmCostDate(intakeStats?.asOf)===data.until?' · '+tr("قراءة العيادة","קריאת המרפאה")+' '+esc(clock(intakeStats.asOf)):"")+'</p>';
  for(const r of rows){
   const name=r.id==="52566511248658"?tr("الزراعة والتركيبات","השתלות ושיקום הפה"):tr("التقويم الشفاف","יישור שיניים שקוף");
   const metrics=[[tr("طلب أول","פנייה ראשונה"),r.total,r.perRequest],[tr("حجز","קביעת תור"),r.booked,r.perBooking],[tr("حضور","הגעה"),r.arrived,r.perArrival]];
   content+='<div class="sectionHead"><h3>'+name+' · <bdi>'+r.id+'</bdi></h3><b>'+tr("المصروف","הוצאה")+' '+money(r.spend)+'</b></div>'+
    '<div class="adCounts">'+metrics.map(([label,n,cost])=>'<div><span>'+label+'</span><strong>'+(n??"—")+'</strong><span>'+tr("التكلفة لكل نتيجة","עלות לתוצאה")+'<br>'+money(cost)+'</span></div>').join("")+'</div>';
  }
  content+='<p class="hint">'+tr("نحسب أول طلب لكل رقم من نموذج مدفوع مرتبط بإعلان، والحجز والحضور المسجّلين له حتى آخر قراءة. نستبعد طلبات الموقع وحالات التعارض.","סופרים פנייה ראשונה לכל מספר מטופס ממומן המשויך למודעה ואת קביעת התור וההגעה שנרשמו עד העדכון. פניות מהאתר ושיוך לא ודאי אינם נכללים.")+'</p>';
  if(rows.some(r=>r.spend===null||r.booked===null||!r.arrived))
   content+='<p class="hint">'+tr("الشرطة تعني أن البيانات غير مكتملة أو لا توجد نتائج لحساب التكلفة. حدّث بيانات العيادة إذا كانت المطابقة ناقصة.","מקף מציין נתונים חסרים או שאין תוצאות לחישוב עלות. אם חסרות התאמות יש לעדכן את נתוני המרפאה.")+'</p>';
 }else if(crmCostState==="error"||data){
  content='<p role="alert">'+tr("تعذّر التحقق من المصروف لهذه الفترة. أعد المحاولة.","לא ניתן לאמת הוצאות לתקופה זו. נסו שוב.")+'</p>';
 }
 return '<section class="card adReport" id="campaignCosts"><div class="sectionHead"><h2>'+tr("تكلفة الطلب والحجز والحضور","עלות פנייה, קביעת תור והגעה")+'</h2>'+
  '<button type="button" class="outline" data-campaign-costs '+(busy?"disabled":"")+'>'+button+'</button></div>'+
  '<p class="hint">'+tr("حساب 4152 · آخر 30 يومًا بما فيها اليوم بتوقيت القدس. الحساب داخل العيادة دون إرسال سجلات إلى ميتا.","חשבון 4152 · 30 הימים האחרונים כולל היום בשעון ירושלים. החישוב במרפאה ללא שליחת רשומות ל־Meta.")+'</p>'+
  '<div aria-live="polite">'+content+'</div></section>';
}
async function refreshCampaignCosts(){
 if(!hubAllowed()||crmCostState==="busy")return;
 const ticket=++crmCostTicket;
 const paint=()=>{const panel=document.getElementById("campaignCosts");if(panel)panel.outerHTML=campaignCostsPanel()};
 crmCostSnapshot=null;crmCostState="busy";paint();
 try{
  const data=await api("full-meta-costs",{});
  if(ticket!==crmCostTicket||!hubAllowed())return;
  if(!crmCostRows(data,intakeStats,day()))throw Error("INVALID_COSTS");
  crmCostSnapshot=data;crmCostState="ready";
 }catch{
  if(ticket===crmCostTicket)crmCostState="error";
 }finally{
  if(ticket===crmCostTicket){
   if(!hubAllowed())clearCampaignCosts();
   else paint();
  }
 }
}
document.addEventListener("click",event=>{
 if(event.target.closest?.("[data-campaign-costs]"))refreshCampaignCosts();
});
