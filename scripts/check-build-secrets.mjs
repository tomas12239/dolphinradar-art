import {readdirSync,lstatSync,readFileSync} from 'node:fs';
import path from 'node:path';
const secrets=['CLOUDFLARE_API_TOKEN','AUTH_GOOGLE_SECRET','AUTH_SECRET','PAYPAL_CLIENT_SECRET'].map(key=>process.env[key]).filter(value=>value&&value.length>=12);
let count=0;
function scan(dir){for(const name of readdirSync(dir)){const file=path.join(dir,name);const stat=lstatSync(file);if(stat.isSymbolicLink())continue;if(stat.isDirectory())scan(file);else if(stat.isFile()){const data=readFileSync(file);if(secrets.some(secret=>data.includes(Buffer.from(secret))))throw new Error('A private credential was detected in the build output; deploy stopped.');count++;}}}
scan('.open-next');console.log(`Build credential scan passed (${count} files).`);
