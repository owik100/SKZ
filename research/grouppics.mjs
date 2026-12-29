const sl=s=>new Promise(r=>setTimeout(r,s));const api='https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1280&';
const j=async q=>{const r=await fetch(api+q,{headers:{'User-Agent':'OfflineFanSiteBuilder/1.0'}});if(!r.ok){console.log(r.status);return {}}return r.json()};
let d=await j('titles='+encodeURIComponent('File:Stray Kids at the 40th Golden Disc Awards, January 10, 2026 (1).png|File:Stray Kids in 2026.png'));
for(const p of Object.values(d.query?.pages||{}))console.log(p.title,JSON.stringify(p.imageinfo[0].extmetadata.ImageDescription?.value).slice(0,900));
const out=[];for(const y of [2018,2019,2023,2024]){await sl(3000);d=await j('generator=categorymembers&gcmtype=file&gcmlimit=40&gcmtitle='+encodeURIComponent('Category:Stray Kids in '+y));
for(const p of Object.values(d.query?.pages||{})){const i=p.imageinfo[0],m=i.extmetadata;out.push({t:p.title,w:i.width,h:i.height,url:i.url,thumb:i.thumburl,desc:i.descriptionurl,lic:m.LicenseShortName?.value,licUrl:m.LicenseUrl?.value,artist:(m.Artist?.value||'').replace(/<[^>]+>/g,'').trim(),date:m.DateTimeOriginal?.value});console.log(y,p.title,i.width+'x'+i.height,m.LicenseShortName?.value)}}
(await import('fs')).writeFileSync('grouppics.json',JSON.stringify(out,null,1))
