(()=>{const d=document.documentElement,get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let s=+get('size')||19;const size=()=>d.style.setProperty('--s',s+'px');size();d.classList.toggle('light',get('light')==='1');
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='theme')set('light',d.classList.toggle('light')?'1':'0');else{s=Math.min(28,Math.max(15,s+(a==='plus'?2:-2)));set('size',s);size()}});
if(document.body.classList.contains('read'))set('last',location.pathname.split('/').pop());
const r=document.getElementById('resume'),l=get('last');if(r&&l){r.href='str/'+l;r.hidden=false}
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const a=document.getElementById({ArrowLeft:'prev',ArrowRight:'next'}[e.key]);if(a)location.href=a.href})})();