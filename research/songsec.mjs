import fs from 'fs';import {strip} from './strip.mjs';
const re=new RegExp(process.argv[2]);
for(const f of fs.readdirSync('wiki/albums').filter(f=>re.test(f))){let t=strip(fs.readFileSync('wiki/albums/'+f,'utf8'));
 let i=t.search(/={2,3} ?Songs ?={2,3}/);if(i<0)i=t.search(/== ?(Music and lyrics|Composition|Music|Lyrics and music)/);if(i<0){console.log('#####',f,'NO SECTION');continue}
 let s=t.slice(i+10);let e=s.search(/\n== ?[A-Z]/);s=s.slice(0,e<0?7000:e);console.log('#####',f,'\n'+s.slice(0,+process.argv[3]||7000))}
