import fs from 'node:fs';import {strip} from './strip.mjs';
const [,,re,max]=process.argv;
for(const f of fs.readdirSync('wiki/albums')){if(!new RegExp(re,'i').test(f))continue;const t=strip(fs.readFileSync('wiki/albums/'+f,'utf8')).replace(/\{\{[^{}]*\}\}/g,'');
const parts=t.split(/\n(?===+[^=]+==+)/);const keep=parts.filter((p,i)=>i==0||/^==+\s*(Composition|Music|Lyrics|Background|Content|Songs|Overview|Themes|Title|Track)/i.test(p));
console.log('#####',f);console.log(keep.filter(p=>!/^==+\s*Track/i.test(p)).map((p,i)=>i==0?p.replace(/^[\s\S]*?\n\}\}\n/,'').slice(0,900):p).join('\n').slice(0,+max||5000))}
