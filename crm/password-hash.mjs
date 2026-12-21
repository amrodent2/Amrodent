// Supply the password via stdin from a secure terminal, never as a command-line argument.
import {randomBytes,scryptSync} from 'node:crypto';
const chunks=[];for await(const chunk of process.stdin)chunks.push(chunk);
const password=Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/,'');
if(password.length<14||password.length>256||/^(admin|password|123456)/i.test(password)){console.error('Choose a unique password of at least 14 characters.');process.exit(1)}
const salt=randomBytes(16),derived=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
process.stdout.write('scrypt:'+salt.toString('hex')+':'+derived.toString('hex')+'\n');
