// Offline, one-time restoration. Stop the new CRM server first. Feed the trusted owner export via stdin.
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
try{
 let chunks=[],bytes=0;
 for await(const chunk of process.stdin){bytes+=chunk.length;if(bytes>1500000)throw Error('Backup too large');chunks.push(chunk)}
 const backup=JSON.parse(Buffer.concat(chunks).toString('utf8'));
 if(!backup||!Array.isArray(backup.leads)||backup.leads.length>12000)throw Error('Invalid backup');
 const keys=new Set();
 for(const lead of backup.leads){if(!lead||typeof lead.id!=='string'||!lead.id.trim()||keys.has(lead.id)||typeof lead.name!=='string'||!lead.name.trim()||String(lead.phone??'').replace(/\D/g,'').length<8||String(lead.phone??'').replace(/\D/g,'').length>15)throw Error('Invalid or duplicate lead; restore cancelled');keys.add(lead.id)}
 if(!process.env.CRM_DATA_DIR||!path.isAbsolute(process.env.CRM_DATA_DIR))throw Error('Missing private storage directory');
 const root=fs.realpathSync(process.env.CRM_DATA_DIR),cwd=fs.realpathSync(process.cwd());
 if(root===cwd||root.startsWith(cwd+path.sep)||(fs.statSync(root).mode&0o077)!==0)throw Error('Unsafe storage');
 const file=path.join(root,'amrodent-crm.sqlite');
 if(!fs.existsSync(file)||!fs.lstatSync(file).isFile()||(fs.statSync(file).mode&0o077)!==0)throw Error('Initialize the new private CRM database first');
 const sqlite=new DatabaseSync(file);
 try{
  sqlite.exec('BEGIN IMMEDIATE');
  if(sqlite.prepare('SELECT COUNT(*) AS count FROM crm_state').get().count!==0||sqlite.prepare('SELECT COUNT(*) AS count FROM incoming_leads').get().count!==0)throw Error('Existing state; restore refused to protect follow-ups');
  sqlite.prepare('INSERT INTO crm_state(user_id,revision,payload,updated_at) VALUES(?,?,?,?)').run('owner',1,JSON.stringify(backup),new Date().toISOString());
  sqlite.exec('COMMIT');console.log('Restored records: '+backup.leads.length);
 }catch{try{sqlite.exec('ROLLBACK')}catch{}throw Error('Restore failed or existing data found; no changes made')}finally{sqlite.close()}
}catch{console.error('Restore refused. Verify a valid owner export and an empty private database. No record details logged.');process.exitCode=1}
