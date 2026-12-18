import fs from 'fs';
const UA={headers:{'User-Agent':'SonnetsBot/1.0 (test@example.com)'}};
const get=async t=>{for(let k=0;k<5;k++){const r=await fetch('https://ru.wikisource.org/w/index.php?action=raw&title='+encodeURIComponent(t),UA);const s=await r.text();if(r.ok&&!s.includes('Wikimedia Error'))return s;await new Promise(r=>setTimeout(r,2000));}return null;};
for(let i=1;i<=154;i++){
  let s=fs.readFileSync(`ru/${i}.txt`,'utf8');
  if(s.includes('<poem>'))continue;
  const base=`Сонет ${i} (Шекспир; Гербель)`;
  s=await get(base);
  if(s&&!s.includes('<poem>')){ s=await get(base+'/ПССт 1882 (ВТ)'); }
  console.log(i, s&&s.includes('<poem>')?'ok':'FAIL');
  if(s)fs.writeFileSync(`ru/${i}.txt`,s);
  await new Promise(r=>setTimeout(r,500));
}
