import fs from 'node:fs';
const d=JSON.parse(fs.readFileSync('itunes/tracks.json'));const have=new Set(d.songs.map(s=>s.collectionId));
const miss=d.albums.filter(a=>!have.has(a.collectionId));
await Promise.all(miss.map(async a=>{for(const c of ['us','gb']){const r=await (await fetch(`https://itunes.apple.com/lookup?id=${a.collectionId}&entity=song&limit=200&country=${c}`)).json();const s=r.results.filter(x=>x.wrapperType=='track');console.log(a.collectionName,c,s.length);if(s.length){d.songs.push(...s);break}}}));
fs.writeFileSync('itunes/tracks.json',JSON.stringify(d));
const skip=/Remix|Sped Up|Slowed|Instrumental|Version\)|Ver\.\) - Single/;
for(const a of d.albums.sort((x,y)=>x.releaseDate<y.releaseDate?-1:1)){if(skip.test(a.collectionName))continue;const t=d.songs.filter(s=>s.collectionId==a.collectionId).sort((x,y)=>x.discNumber-y.discNumber||x.trackNumber-y.trackNumber);if(t.length>1)console.log('#',a.collectionName,a.releaseDate.slice(0,10),'::',t.map(s=>s.trackNumber+'.'+s.trackName+(s.kind!='song'?'['+s.kind+']':'')).join('; '))}
