import fs from 'node:fs';
const d=JSON.parse(fs.readFileSync('itunes/tracks.json'));const jp=JSON.parse(fs.readFileSync('itunes/albums_jp.json')).results.filter(r=>r.wrapperType=='collection');
const have=new Set(d.songs.map(s=>s.collectionId));const miss=d.albums.filter(a=>!have.has(a.collectionId));
const n=s=>s.toLowerCase().replace(/ - (single|ep)$/,'').replace(/\[.*?\]/g,'').replace(/[^a-z0-9]/g,'');
await Promise.all(miss.map(async a=>{const j=jp.find(x=>n(x.collectionName)==n(a.collectionName));let s=[];if(j){const r=await (await fetch(`https://itunes.apple.com/lookup?id=${j.collectionId}&entity=song&limit=200&country=jp`)).json();s=r.results.filter(x=>x.wrapperType=='track').map(x=>({...x,collectionId:a.collectionId}));d.songs.push(...s)}console.log(a.collectionName,!!j,s.map(x=>x.trackName).join('; '))}));
fs.writeFileSync('itunes/tracks.json',JSON.stringify(d));
