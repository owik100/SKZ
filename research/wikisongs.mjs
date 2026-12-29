import fs from 'node:fs';import {strip} from './strip.mjs';
// Zamienia kod źródłowy artykułu z listą piosenek na dane. Używa tego też scripts/news.mjs.
export function parse(raw){
const start=raw.indexOf('|+ Name of song');const t=raw.slice(start);const rows=t.split(/\n\|-[^\n]*\n/).slice(1);const out=[];let carry=[];
for(const r of rows){let cells=[];for(const line of r.split('\n')){if(/^\|\}/.test(line))break;if(/^[!|]/.test(line)){cells.push(line.replace(/^[!|]\s*/,''))}else if(cells.length)cells[cells.length-1]+='\n'+line}
 cells=cells.map(c=>{const m=c.match(/^((?:\s*[\w-]+\s*=\s*"[^"]*")+)\s*\|\s*([\s\S]*)$/)||c.match(/^((?:\s*[\w-]+\s*=\s*\S+)+)\s*\|\s*([\s\S]*)$/);return m?{a:m[1],v:m[2]}:{a:'',v:c.replace(/^\|\s*/,'')}});
 if(cells.length<4)continue;
 const col=/lightcoral/.test(cells[0].a)?'single':/lightblue/.test(cells[0].a)?'skz':'';
 const row=[];let ci=0;for(let i=0;i<8;i++){if(carry[i]&&carry[i].n>0){row[i]=carry[i].v;carry[i].n--;continue}const c=cells[ci++];if(!c)continue;const rs=c.a.match(/rowspan\s*=\s*"?(\d+)/);row[i]=c.v;if(rs)carry[i]={n:+rs[1]-1,v:c.v};const cs=c.a.match(/colspan\s*=\s*"?(\d+)/);if(cs)for(let k=1;k<+cs[1];k++)row[++i]=c.v}
 const cl=s=>strip(s||'').replace(/\{\{anchor[^}]*\}\}/g,'').replace(/\{\{(?:lang|korean|small|nowrap)\|(?:[a-z]{2}\|)?([^{}]*)\}\}/gi,'$1').replace(/\{\{(?:lang|korean|small|nowrap)\|(?:[a-z]{2}\|)?([^{}]*)\}\}/gi,'$1');
 const list=s=>cl(s).split(/<br\s*\/?>|\n/).map(x=>x.replace(/\{\{[^}]*\}\}/g,'').replace(/<[^>]*>/g,'').trim()).filter(Boolean);
 const marks=(row[0].match(/dagger|double dagger|⁂|hashtag/)||[''])[0];
 out.push({title:cl(row[0]).replace(/\{\{[^}]*\}\}/g,'').replace(/<[^>]*>/g,' ').replace(/[†‡⁂]/g,'').replace(/\s+/g,' ').trim(),type:col,marks,artist:list(row[1]),lyr:list(row[2]),comp:list(row[3]),arr:list(row[4]),album:list(row[5]).join(' / '),year:(row[6]||'').match(/\d{4}/)?.[0]})}
return out}
if(process.argv[1]?.endsWith('wikisongs.mjs')){const out=parse(fs.readFileSync('wiki/List_of_songs_recorded_by_Stray_Kids.txt','utf8'));fs.writeFileSync('wikisongs.json',JSON.stringify(out,null,1));console.log(out.length);for(const s of out)console.log([s.title,s.type,s.artist.join('+'),s.album,s.year,'L'+s.lyr.length].join(' | '))
}
