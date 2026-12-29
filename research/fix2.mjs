import fs from 'node:fs';
const ed=(p,...r)=>{let s=fs.readFileSync(p,'utf8');for(const [a,b] of r){if(!s.includes(a)){console.log('BRAK',p,a.slice(0,60));continue}s=s.replace(a,()=>b)}fs.writeFileSync(p,s)};
ed('content/members.mjs',["gościnnie na EP-ce „Know” Lee Know","zapowiedź: gościnnie na EP-ce „Know” Lee Know, 19 stycznia 2027"]);
ed('src/styles/global.css',["clamp(28px, 4vw, 56px); display: grid; gap: 18px; }","clamp(28px, 4vw, 56px); display: grid; gap: clamp(20px, 2.8vw, 36px); }"]);
ed('src/scripts/app.ts',["t.closest('.cover')) t.remove(); }, true);","t.closest('.cover')) t.remove();\n  else if (t instanceof HTMLImageElement && !t.dataset.retry && !t.closest('.peek')) { t.dataset.retry = '1'; setTimeout(() => { t.src = t.src; }, 1500); }\n}, true);"]);
