import fs from 'fs';
const c=JSON.parse(fs.readFileSync('commons.json','utf8'));const all=new Map(Object.values(c).flat().map(x=>[x.t.replace('File:',''),x]));
const want={group:['Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1).png','Stray Kids in 2026.png'],
'bang-chan':['Bang Chan of Stray Kids, February 23, 2026 (1).png','Bang Chan from Stray Kids at the Fendi event, 15 July 2026 (1).png','Bang Chan from Stray Kids at the Fendi event, 15 July 2026 (2).png'],
'lee-know':['Lee Know at the Gucci Edit Room event, July 30, 2026 (1).png','Lee Know at the Gucci Edit Room event, July 30, 2026 (4).png','Lee Know for Marie Claire Korea, April 22, 2026 (3).png'],
changbin:['Changbin of Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1).png','01092026 Stray Kids CHANGBIN X AUTRY PhotoCall 1.png','01092026 Stray Kids CHANGBIN X AUTRY PhotoCall 9.png'],
hyunjin:['Hyunjin of Stray Kids, September 24, 2025.png','Hyunjin of Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1).png','03062026 Hyujin Airport Departure 3.png'],
han:['Han of Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1).png','Han of Stray Kids, June 20, 2026 (1).png','20062026 Stray Kids HAN Airport Departure 4.jpg'],
felix:["Stray Kids' Felix at the Happiz brand launch, 13 April 2026 (1).png",'Lee Felix of Stray Kids at the HERA photocall, 17 April 2026 (1).png','Felix of Stray Kids at Incheon Airport, 18 May 2026 (3).png'],
seungmin:['Seungmin of Stray Kids, March 20, 2025.png','Seungmin of Stray Kids at the Incheon Airport, February 21, 2026 (1).png'],
in:['I.N of Stray Kids at the Incheon Airport, February 25, 2026 (1).png']};
const sl=s=>new Promise(r=>setTimeout(r,s));const out=[];
for(const [k,l] of Object.entries(want))for(const [i,n] of l.entries()){const x=all.get(n);if(!x){console.log('MISSING',n);continue}
 const f=`photos/${k}-${i+1}.${n.split('.').pop()}`;out.push({key:k,n:i+1,file:f,title:n,page:x.desc,lic:x.lic,licUrl:x.licUrl,artist:x.artist,date:x.date});
 if(fs.existsSync(f))continue;const u=(x.w>1280?x.thumb:x.url).split('?')[0];
 const r=await fetch(u,{headers:{'User-Agent':'OfflineFanSiteBuilder/1.0'}});if(!r.ok){console.log(r.status,n);if(r.status==429)await sl(15000);continue}
 fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));await sl(1300)}
fs.writeFileSync('photos.json',JSON.stringify(out,null,1));console.log('saved',fs.readdirSync('photos').length,'of',out.length)
