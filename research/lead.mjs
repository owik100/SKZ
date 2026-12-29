import fs from 'fs';import {strip} from './strip.mjs';
for(const m of ['Bang_Chan','Lee_Know','Changbin','Hyunjin','Han_(musician)','Felix_(rapper)','Seungmin','I.N']){let t=strip(fs.readFileSync('wiki/'+m+'.txt','utf8'));const b=t.search(/\n==\s*Discography/);t=t.slice(0,b).replace(/\{\{[^{}]*\}\}/g,'').replace(/^\|.*$/gm,'').replace(/\n{2,}/g,'\n');console.log('#####',m,'\n'+t.slice(0,3400))}
