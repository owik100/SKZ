// Po `astro build`: tworzy dist/sw.js z listą plików do pracy offline.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { BASE } from './base.mjs';
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const files = fs.readdirSync(dist, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name)).filter((f) => !f.endsWith('sw.js')).sort();
const hash = crypto.createHash('sha256'); let size = 0;
const urls = [];
for (const f of files) {
  const rel = path.relative(dist, f).replaceAll('\\', '/'); const b = fs.readFileSync(f);
  // Zdjęcia: do pamięci trafia wersja średnia, duże pliki wczytują się przy okazji.
  if (/\.(webp|jpg)$/.test(rel) && b.length > 260_000) continue;
  if (/\.woff$/.test(rel)) continue;
  // Obrazki podglądu linków (JPG) i mapa strony są tylko dla innych serwisów.
  if (/\.jpg$/.test(rel) || rel === 'sitemap.xml') continue;
  hash.update(rel).update(b); size += b.length;
  urls.push(BASE + '/' + rel.replace(/(^|\/)index\.html$/, '$1'));
}
const v = hash.digest('hex').slice(0, 12);
const core = [`${BASE}/`, `${BASE}/404.html`, `${BASE}/manifest.webmanifest`, ...urls.filter((u) => /\.(css|js)$/.test(u) || /archivo-latin(-ext)?-.*woff2$/.test(u))];
const rest = urls.filter((u) => !core.includes(u));
fs.writeFileSync(path.join(dist, 'sw.js'), `const V='skz-${v}',ART='skz-okladki',CORE=${JSON.stringify(core)},REST=${JSON.stringify(rest)};
self.addEventListener('install',(e)=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(CORE.map((u)=>new Request(u,{cache:'reload'})));for(let i=0;i<REST.length;i+=24)await Promise.all(REST.slice(i,i+24).map((u)=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));await self.skipWaiting()})()));
self.addEventListener('activate',(e)=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('skz-')&&k!==V&&k!==ART)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',(e)=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
if(u.hostname.endsWith('.mzstatic.com')&&r.destination==='image'){e.respondWith((async()=>{const c=await caches.open(ART);const h=await c.match(r.url);if(h)return h;const n=await fetch(r);if(n.ok&&n.type!=='opaque')e.waitUntil(c.put(r.url,n.clone()));return n})());return}
if(u.origin!==location.origin)return;
e.respondWith((async()=>{const c=await caches.open(V);let p=u.pathname;if(!p.endsWith('/')&&!/\\.\\w+$/.test(p))p+='/';const h=await c.match(p);if(h)return h;
try{const n=await fetch(r);if(n.ok&&n.status===200)e.waitUntil(c.put(p,n.clone()));return n}catch(x){if(r.destination==='image'){const stem=p.replace(/_[^_]*$/,'').split('/').pop().split('.')[0];const k=(await c.keys()).find((q)=>new URL(q.url).pathname.split('/').pop().split('.')[0]===stem);if(k)return c.match(k)}
if(r.mode==='navigate'||(r.headers.get('accept')||'').includes('text/html')||p.endsWith('/'))return (await c.match('${BASE}/404.html'))||Response.error();return Response.error()}})())});
`);
console.log(`sw.js: ${core.length + rest.length} plików, ${(size / 1e6).toFixed(1)} MB, wersja ${v}`);
