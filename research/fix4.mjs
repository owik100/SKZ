import fs from 'node:fs';
const ed=(p,...r)=>{let s=fs.readFileSync(p,'utf8');for(const [a,b] of r){if(!s.includes(a)){console.log('BRAK',p,a.slice(0,60));continue}s=s.replaceAll(a,()=>b)}fs.writeFileSync(p,s)};
ed('src/styles/global.css',[".search { flex: 1 1 280px; }","[data-filter='songs'] .tools { border-bottom: 0; margin-bottom: 0; }\n.search { flex: 1 1 280px; }"]);
ed('src/pages/zespol.astro',["Na liczbach","W liczbach"]);
ed('src/pages/piosenki/index.astro',["Tytuł po angielsku, koreańsku albo polsku","Tytuł w dowolnym języku"]);
