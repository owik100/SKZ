import fs from 'node:fs';
const ed=(p,...r)=>{let s=fs.readFileSync(p,'utf8');for(const [a,b] of r){if(!s.includes(a)){console.log('BRAK',p,a.slice(0,60));continue}s=s.replaceAll(a,()=>b)}fs.writeFileSync(p,s)};
ed('src/styles/global.css',[".prose a, .foot a",".prose a:not(.btn), .foot a"],[".band-ko { font: 400 ",".band-ko { font-synthesis: none; font: 700 "],[".draw-n { font: 400 ",".draw-n { font-synthesis: none; font: 700 "],[".band-m { margin-top: 12px; }",".band-m { margin-top: 18px; }"]);
ed('src/lib/data.ts',["({ ...s, ...tame(s.color) }))","({ ...s, ...tame(s.color), native: s.native.replace(/\\s*;\\s*/g, ' / ') }))"]);
