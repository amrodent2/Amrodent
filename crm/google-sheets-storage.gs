// Separate AmroDent CRM state bridge, owner account only.
// The spreadsheet is NEVER shared. The web endpoint accepts only HMAC-authenticated
// calls from Vercel; all state bytes are AES-GCM ciphertext created on Vercel.
const STATE_FILE='AmroDent CRM – Private Storage';
const PROPERTY_ID='CRM_PRIVATE_STORAGE_ID';
const PROPERTY_SECRET='CRM_BRIDGE_SECRET';
const MAX_PAYLOAD=3500000;
const CHUNK_SIZE=40000;

function setupStorage(){
  const props=PropertiesService.getScriptProperties();
  const secret=props.getProperty(PROPERTY_SECRET);
  if(!secret||!/^[a-f0-9]{64}$/.test(secret))throw new Error('Configure CRM_BRIDGE_SECRET in Script Properties first.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    if(props.getProperty(PROPERTY_ID))return 'Already configured';
    const ss=SpreadsheetApp.create(STATE_FILE);
    const control=ss.getSheets()[0];control.setName('Control');
    control.getRange('A1:D1').setValues([['Revision','Active slot','Chunks','Ciphertext SHA-256']]);
    control.getRange('A2:D2').setValues([[0,'A',0,digest_('')]]);
    ss.insertSheet('State A');ss.insertSheet('State B');
    SpreadsheetApp.flush();
    props.setProperty(PROPERTY_ID,ss.getId());
    return 'Private storage created';
  }finally{lock.releaseLock()}
}
function hex_(bytes){return bytes.map(b=>(('0'+((b+256)%256).toString(16)).slice(-2))).join('')}
function digest_(text){return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text,Utilities.Charset.UTF_8))}
function sign_(text,secret){return hex_(Utilities.computeHmacSha256Signature(text,secret,Utilities.Charset.UTF_8))}
function equal_(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==64||b.length!==64)return false;let d=0;for(let i=0;i<64;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function reply_(status,rev,nonce,payload,secret){
  const sig=sign_([status,rev,nonce,payload].join('\n'),secret);
  return ContentService.createTextOutput(JSON.stringify({status:status,revision:rev,nonce:nonce,payload:payload,sig:sig})).setMimeType(ContentService.MimeType.JSON);
}
function denied_(){return ContentService.createTextOutput('{"error":"Unauthorized"}').setMimeType(ContentService.MimeType.JSON)}
function doGet(){return denied_()}
function doPost(e){
  const props=PropertiesService.getScriptProperties(),secret=props.getProperty(PROPERTY_SECRET),id=props.getProperty(PROPERTY_ID);
  if(!secret||!id||!e||!e.postData||typeof e.postData.contents!=='string'||e.postData.contents.length>MAX_PAYLOAD+2000)return denied_();
  let b;try{b=JSON.parse(e.postData.contents)}catch(_){return denied_()}
  if(!b||['read','write'].indexOf(b.op)<0||!Number.isSafeInteger(b.revision)||b.revision<0||!Number.isSafeInteger(b.ts)||Math.abs(Date.now()-b.ts)>90000||typeof b.nonce!=='string'||!/^[a-f0-9]{32}$/.test(b.nonce)||typeof b.payload!=='string'||b.payload.length>MAX_PAYLOAD||!equal_(b.sig,sign_([b.op,b.revision,b.ts,b.nonce,b.payload].join('\n'),secret)))return denied_();
  if(b.op==='read'&&(b.payload!==''||b.revision!==0))return denied_();
  if(b.op==='write'&&(!b.payload||!/^[A-Za-z0-9+/]+={0,2}$/.test(b.payload)))return denied_();
  const lock=LockService.getScriptLock();
  try{
    lock.waitLock(15000);
    const ss=SpreadsheetApp.openById(id),control=ss.getSheetByName('Control');
    if(!control)throw new Error('Missing storage structure');
    const meta=control.getRange('A2:D2').getValues()[0],rev=meta[0],active=meta[1],count=meta[2],sha=meta[3];
    if(!Number.isSafeInteger(rev)||rev<0||['A','B'].indexOf(active)<0||!Number.isInteger(count)||count<0||count>Math.ceil(MAX_PAYLOAD/CHUNK_SIZE)||typeof sha!=='string')throw new Error('Invalid storage');
    if(b.op==='read'){
      const payload=readSlot_(ss.getSheetByName('State '+active),count);
      if(digest_(payload)!==sha)throw new Error('Corrupt state');
      return reply_('ok',rev,b.nonce,payload,secret);
    }
    if(rev!==b.revision)return reply_('conflict',rev,b.nonce,'',secret);
    const dest=active==='A'?'B':'A',slot=ss.getSheetByName('State '+dest);
    const rows=[];for(let i=0;i<b.payload.length;i+=CHUNK_SIZE)rows.push(['b:'+b.payload.slice(i,i+CHUNK_SIZE)]);
    if(!slot||rows.length>slot.getMaxRows())throw new Error('Invalid slot');
    const range=slot.getRange(1,1,rows.length,1);range.setNumberFormat('@');range.setValues(rows);
    SpreadsheetApp.flush();
    const staged=readSlot_(slot,rows.length);
    if(staged!==b.payload)throw new Error('Stage verification failed');
    // Publish the new pointer only after complete verification; old slot remains intact.
    control.getRange('A2:D2').setValues([[rev+1,dest,rows.length,digest_(staged)]]);
    SpreadsheetApp.flush();
    return reply_('ok',rev+1,b.nonce,'',secret);
  }catch(_){return reply_('error',0,b.nonce,'',secret)}
  finally{try{lock.releaseLock()}catch(_){}}
}
function readSlot_(sheet,count){
  if(!sheet)throw new Error('Missing slot');
  if(count===0)return '';
  const rows=sheet.getRange(1,1,count,1).getValues();
  const parts=rows.map(row=>{const v=row[0];if(typeof v!=='string'||v.slice(0,2)!=='b:')throw new Error('Invalid chunk');return v.slice(2)});
  const payload=parts.join('');if(payload.length>MAX_PAYLOAD)throw new Error('Too large');return payload;
}
