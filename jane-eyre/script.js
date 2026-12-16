const $=s=>document.querySelector(s),get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
if(get('night')==='1')document.documentElement.classList.add('night');
$('#theme').onclick=()=>set('night',document.documentElement.classList.toggle('night')?'1':'0');
const m=$('#mark');if(m)m.onclick=()=>{set('mark',m.dataset.ch);m.textContent='Закладка сохранена'};
const r=$('#resume');if(r&&get('mark')){r.href='glavy/'+get('mark')+'.html';r.hidden=false}
const f=$('#find');if(f)f.oninput=()=>document.querySelectorAll('.list li').forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(f.value.toLowerCase()));
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const a=$(e.key==='ArrowLeft'?'#prev':e.key==='ArrowRight'?'#next':'#none');if(a)location.href=a.href});