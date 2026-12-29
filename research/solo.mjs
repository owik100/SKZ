import fs from 'node:fs';import {strip} from './strip.mjs';
for(const m of ['Bang_Chan','Lee_Know','Changbin','Hyunjin','Han_(musician)','Felix_(rapper)','Seungmin','I.N']){
 let t=strip(fs.readFileSync('wiki/'+m+'.txt','utf8'));const a=t.search(/\n==\s*Discography\s*==/);let b=t.slice(a+5).search(/\n==\s*(Videography|Filmography)\s*==/);t=t.slice(a,a+5+b);
 t=t.replace(/\n===\s*Songwriting credits\s*===[\s\S]*?(?=\n==|$)/,'');
 console.log('#####',m);let sec='';
 for(const row of t.split(/\n\|-[^\n]*/)){const h=row.match(/\n==+\s*([^=]+?)\s*==+/g);const line=row.split('\n').filter(l=>/^[!|]/.test(l)&&!/scope="?col|^\|\+|^\|\}|^\{\|/.test(l)).map(l=>l.replace(/^[!|]\s*/,'').replace(/^(?:[\w-]+\s*=\s*(?:"[^"]*"|\S+)\s*)+\|/,m=>{const r=m.match(/rowspan="?(\d+)/);return r?`[x${r[1]}]`:''}).replace(/<br\s*\/?>/g,' ').replace(/\{\{small\|([^{}]*)\}\}/g,'$1').replace(/<[^>]*>/g,'').replace(/(— ?\|\| ?)+—?/g,'').trim()).filter(x=>x&&!/^[\s—|\d*]*$/.test(x)||/^(\[x\d+\])?\d{4}$/.test(x));
  if(line.length)console.log('-',line.join(' | ').slice(0,170));if(h)console.log(h.map(x=>x.trim()).join(' '));}
}
