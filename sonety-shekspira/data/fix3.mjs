import fs from 'fs';
const UA={headers:{'User-Agent':'SonnetsBot/1.0 (test@example.com)'}};
for(const i of [40,54,55,56,122]){
  const t=`Сонет ${i} (Шекспир; Гербель)/ПССт 1882 (ВТ)`;
  const j=await (await fetch('https://ru.wikisource.org/w/api.php?action=parse&format=json&prop=text&formatversion=2&page='+encodeURIComponent(t),UA)).json();
  const h=j.parse.text;
  const parts=[...h.matchAll(/<div class="poem">([\s\S]*?)<\/p>\s*<\/div>/g)].map(m=>m[1]);
  let s=parts.join('\n').replace(/<div class="title[^>]*>[\s\S]*?<\/div>/g,'').replace(/<br\s*\/?>/g,'').replace(/<[^>]+>/g,'').replace(/&#160;|&nbsp;/g,' ');
  s=s.split('\n').map(l=>l.trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
  fs.writeFileSync(`ru/${i}.txt`,'<poem>\n'+s+'\n</poem>');
  console.log(i);console.log(s);
}
