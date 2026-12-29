import fs from 'node:fs';
const us=JSON.parse(fs.readFileSync('itunes/albums_us.json')).results.filter(r=>r.wrapperType=='collection');
const jp=JSON.parse(fs.readFileSync('itunes/albums_jp.json')).results.filter(r=>r.wrapperType=='collection');
const out={albums:[],songs:[]};
async function get(ids,c){for(let i=0;i<5;i++){const r=await fetch(`https://itunes.apple.com/lookup?id=${ids}&entity=song&limit=200&country=${c}`);if(r.ok)return (await r.json()).results;console.log('retry',r.status);await new Promise(s=>setTimeout(s,15000));}throw 1}
const ids=us.map(a=>a.collectionId);
for(let i=0;i<ids.length;i+=8){const r=await get(ids.slice(i,i+8).join(','),'us');out.albums.push(...r.filter(x=>x.wrapperType=='collection'));out.songs.push(...r.filter(x=>x.wrapperType=='track'));await new Promise(s=>setTimeout(s,3200));}
const un=jp.find(a=>a.collectionName.startsWith('UNVEIL'));const r=await get(un.collectionId,'jp');out.albums.push(...r.filter(x=>x.wrapperType=='collection'));out.songs.push(...r.filter(x=>x.wrapperType=='track'));
fs.writeFileSync('itunes/tracks.json',JSON.stringify(out));
const by={};for(const s of out.songs)by[s.collectionId]=(by[s.collectionId]||0)+1;
console.log(out.albums.length,out.songs.length);for(const a of out.albums)if(by[a.collectionId]!=a.trackCount)console.log('MISMATCH',a.collectionName,a.trackCount,by[a.collectionId]);
