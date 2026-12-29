import fs from 'node:fs';
const H={'User-Agent':'OfflineFanSiteBuilder/1.0'};
const api=async p=>{for(let i=0;i<2;i++){const r=await fetch('https://commons.wikimedia.org/w/api.php?format=json&maxlag=5&'+new URLSearchParams(p),{headers:H});const t=await r.text();try{return JSON.parse(t)}catch{console.log('wait',r.status);await new Promise(s=>setTimeout(s,20000))}}throw Error('limit')};
const out={};const add=(k,r)=>{for(const p of Object.values(r.query?.pages||{})){const i=p.imageinfo?.[0];if(!i)continue;const e=i.extmetadata;(out[k]??=[]).push({t:p.title,w:i.width,h:i.height,url:i.url,thumb:i.thumburl,desc:i.descriptionurl,lic:e.LicenseShortName?.value,licUrl:e.LicenseUrl?.value,artist:e.Artist?.value.replace(/<[^>]*>/g,'').trim(),date:e.DateTimeOriginal?.value})}};
const f=['Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1).png','Bang Chan of Stray Kids, February 23, 2026 (1).png','Lee Know at the Gucci Edit Room event, July 30, 2026 (1).png','Changbin of Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1).png','Hyunjin of Stray Kids, September 24, 2025.png','Han of Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1).png',"Stray Kids' Felix at the Happiz brand launch, 13 April 2026 (1).png",'Seungmin of Stray Kids, March 20, 2025.png','I.N of Stray Kids at the Incheon Airport, February 25, 2026 (1).png'];
const ii={prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'1280'};
add('infobox',await api({action:'query',titles:f.map(x=>'File:'+x).join('|'),...ii}));
for(const c of ['Stray Kids in 2026','Bang Chan in 2026','Lee Know in 2026','Seo Chang-bin in 2026','Hwang Hyun-jin in 2026','Han (rapper) in 2026','Felix (rapper) in 2026','Kim Seung-min in 2026','I.N in 2026','Stray Kids by year']){await new Promise(s=>setTimeout(s,3500));
 if(c.endsWith('by year')){const r=await api({action:'query',list:'categorymembers',cmtitle:'Category:'+c,cmlimit:'50'});console.log(c,r.query.categorymembers.map(x=>x.title).join(';'));continue}
 add(c,await api({action:'query',generator:'categorymembers',gcmtitle:'Category:'+c,gcmtype:'file',gcmlimit:'40',...ii}))}
fs.writeFileSync('commons.json',JSON.stringify(out,null,1));
for(const k in out){console.log('##',k);for(const x of out[k])console.log(' ',x.t.slice(5),x.w+'x'+x.h,x.lic,'|',x.artist?.slice(0,40))}
