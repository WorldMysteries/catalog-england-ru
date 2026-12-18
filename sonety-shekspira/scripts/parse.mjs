import fs from 'fs';
const en=fs.readFileSync('data/en.txt','utf8').replace(/\r/g,'');
const body=en.slice(en.indexOf('THE SONNETS'), en.indexOf('*** END'));
const roman=s=>{const m={I:1,V:5,X:10,L:50,C:100};let t=0;for(let i=0;i<s.length;i++){const a=m[s[i]],b=m[s[i+1]]||0;t+=a<b?-a:a;}return t;};
const blocks=body.split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean);
const enMap={};let cur=null;
for(const b of blocks){
  if(/^[IVXLC]+$/.test(b)){cur=roman(b);enMap[cur]=[];continue;}
  if(cur)enMap[cur].push(...b.split('\n').map(l=>l.trim()));
}
const out=[];
for(let i=1;i<=154;i++){
  let r=fs.readFileSync(`data/ru/${i}.txt`,'utf8');
  r=r.slice(r.indexOf('<poem>')+6, r.indexOf('</poem>'));
  r=r.replace(/\{\{[^}]*\}\}/g,'').replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g,'$1').replace(/'''?/g,'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ');
  const stanzas=r.trim().split(/\n\s*\n/).map(s=>s.split('\n').map(l=>l.trim()).filter(Boolean)).filter(s=>s.length);
  out.push({n:i,en:enMap[i],ru:stanzas});
}
fs.writeFileSync('data/sonnets.json',JSON.stringify(out,null,1));
console.log(out.filter(s=>!s.en||s.en.length<12||s.en.length>15).map(s=>[s.n,s.en&&s.en.length]));
console.log(out.map(s=>s.ru.flat().length).filter(x=>x!==14).length,'non-14 ru');
console.log(JSON.stringify(out[129]));
