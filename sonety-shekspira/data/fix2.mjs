import fs from 'fs';
const UA={headers:{'User-Agent':'SonnetsBot/1.0 (test@example.com)'}};
for(const i of [40,54,55,56,122]){
  const t=`Сонет ${i} (Шекспир; Гербель)/ПССт 1882 (ВТ)`;
  const r=await fetch('https://ru.wikisource.org/w/api.php?action=parse&format=json&prop=text&formatversion=2&page='+encodeURIComponent(t),UA);
  const j=await r.json();
  const h=j.parse?.text||'';
  const m=h.match(/<div class="poem">([\s\S]*?)<\/div>/);
  console.log(i, m?m[1].slice(0,400):h.slice(0,500));
  if(m){let s=m[1].replace(/<br\s*\/?>/g,'\n').replace(/<\/p>/g,'\n').replace(/<[^>]+>/g,'').replace(/&#160;|&nbsp;/g,' ').replace(/\n{3,}/g,'\n\n').trim();fs.writeFileSync(`ru/${i}.txt`,'<poem>\n'+s+'\n</poem>');}
}
