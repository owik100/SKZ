import fs from 'node:fs';
const p='src/scripts/app.ts';let s=fs.readFileSync(p,'utf8');
const a="void navigator.serviceWorker.register('/sw.js')";if(!s.includes(a))throw 'brak';
fs.writeFileSync(p,s.replace(a,"void navigator.serviceWorker.register('/sw.js').catch(() => {})"));
