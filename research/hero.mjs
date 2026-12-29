import fs from 'node:fs';
let p='src/pages/index.astro', s=fs.readFileSync(p,'utf8');
const a0=s.indexOf('    <div class="hero-t">'), b0=s.indexOf('    <div class="lineup"');
s=s.slice(0,a0)+'    <h1>Stray Kids</h1>\n'+s.slice(b0);
s=s.replace(`    <Credit id="group-1" />\n`,`    <div class="hero-b">
      <p>Ośmiu ludzi, {plural(mainReleases.length, 'wydanie', 'wydania', 'wydań')} i {plural(songs.length, 'piosenka', 'piosenki', 'piosenek')}. Całość po polsku.</p>
      <Credit id="group-1" />
    </div>\n`);
fs.writeFileSync(p,s);
p='src/styles/global.css'; s=fs.readFileSync(p,'utf8');
const a=s.indexOf('.hero-t { display'), b=s.indexOf('.lineup-in { position');
s=s.slice(0,a)+`.hero h1 { font-size: 16.6vw; font-weight: 900; font-stretch: 125%; line-height: .8; letter-spacing: -.045em; white-space: nowrap; padding: .12em calc(var(--pad) - .04em) .22em; }
.hero-b { display: flex; justify-content: space-between; align-items: baseline; gap: 10px 32px; padding: 16px var(--pad) 0; }
.hero-b p { font-size: clamp(1.15rem, 1.8vw, 1.6rem); line-height: 1.3; font-weight: 550; }
`+s.slice(b);
s=s.replace(".lineup-in img { width: 100%; }",".lineup-in img { width: 100%; height: clamp(34vw, calc(100svh - 64px - 19vw), 49.6vw); object-fit: cover; object-position: 50% 22%; }");
s=s.replace(/  \.hero-t \{ flex-direction[^\n]*\n  \.lineup \{[^\n]*\n/,"  .hero-b { flex-direction: column; }\n  .lineup { overflow-x: auto; scrollbar-width: none; } .lineup-in { width: 960px; } .lineup-in img { height: 476px; }\n");
fs.writeFileSync(p,s);
