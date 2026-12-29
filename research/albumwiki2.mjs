import fs from 'node:fs';
const T=['All In (EP)','Go Live (album)','5-Star (Stray Kids album)','Rock-Star (EP)','Circus (EP)','Hollow (Stray Kids EP)','List of songs written by Han'];
const r=await (await fetch('https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles='+encodeURIComponent(T.join('|')),{headers:{'User-Agent':'OfflineFanSiteBuilder/1.0'}})).json();
for(const p of r.query.pages){const c=p.revisions?.[0].slots.main.content;console.log(p.title,c?c.length:'MISSING');if(c)fs.writeFileSync('wiki/albums/'+p.title.replace(/[\/:?]/g,'_')+'.txt',c)}
