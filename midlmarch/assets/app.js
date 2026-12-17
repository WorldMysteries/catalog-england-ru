(function(){
"use strict";
var KEY="middlemarch:";
function get(k,d){try{var v=localStorage.getItem(KEY+k);return v===null?d:v}catch(e){return d}}
function set(k,v){try{localStorage.setItem(KEY+k,v)}catch(e){}}
function readJSON(k,d){try{return JSON.parse(get(k,""))||d}catch(e){return d}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var root=document.documentElement;

/* Оформление: три темы и размер шрифта */
function setTheme(t){
 root.setAttribute("data-theme",t);set("theme",t);
 var bs=document.querySelectorAll("[data-set-theme]");
 for(var i=0;i<bs.length;i++)bs[i].setAttribute("aria-pressed",bs[i].getAttribute("data-set-theme")===t?"true":"false");
}
setTheme(root.getAttribute("data-theme")||"paper");
var bs=document.querySelectorAll("[data-set-theme]");
for(var i=0;i<bs.length;i++)bs[i].addEventListener("click",function(e){setTheme(e.currentTarget.getAttribute("data-set-theme"))});
function fs(d){var c=parseInt(root.getAttribute("data-fs")||"1",10);c=Math.max(0,Math.min(3,c+d));root.setAttribute("data-fs",String(c));set("fs",String(c))}
var up=document.getElementById("fs-up"),dn=document.getElementById("fs-down");
if(up)up.addEventListener("click",function(){fs(1)});
if(dn)dn.addEventListener("click",function(){fs(-1)});

function pos(){var h=document.documentElement,max=h.scrollHeight-h.clientHeight;return max>0?Math.min(1,Math.max(0,(window.pageYOffset||h.scrollTop)/max)):0}
var body=document.body,slug=body.getAttribute("data-slug"),title=body.getAttribute("data-title");
if(slug){
 var bar=document.getElementById("bar"),tick=false;
 var m=location.hash.match(/^#pos=([0-9.]+)/);
 if(m){var f=parseFloat(m[1]);window.addEventListener("load",function(){var h=document.documentElement;window.scrollTo(0,(h.scrollHeight-h.clientHeight)*f)})}
 function onScroll(){
  if(tick)return;tick=true;
  requestAnimationFrame(function(){
   tick=false;var p=pos();if(bar)bar.style.width=(p*100).toFixed(1)+"%";
   set("last",JSON.stringify({slug:slug,title:title,pos:+p.toFixed(3)}));
   if(p>0.82){var done=readJSON("done",{});if(!done[slug]){done[slug]=1;set("done",JSON.stringify(done))}}
  });
 }
 window.addEventListener("scroll",onScroll,{passive:true});onScroll();
 var bm=document.getElementById("bm");
 function paint(){var all=readJSON("bm",{});var on=!!all[slug];bm.setAttribute("aria-pressed",on?"true":"false");bm.textContent=on?"Закладка стоит (снять)":"Поставить закладку"}
 function toggle(){var all=readJSON("bm",{});if(all[slug])delete all[slug];else all[slug]={title:title,pos:+pos().toFixed(3)};set("bm",JSON.stringify(all));paint()}
 if(bm){paint();bm.addEventListener("click",toggle)}
 document.addEventListener("keydown",function(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  var t=e.target&&e.target.tagName;if(t==="INPUT"||t==="TEXTAREA")return;
  var a=null;
  if(e.key==="ArrowRight")a=document.querySelector('a[rel="next"]');
  else if(e.key==="ArrowLeft")a=document.querySelector('a[rel="prev"]');
  else if(e.key==="b"||e.key==="B"){if(bm)toggle();return}
  if(a)location.href=a.href;
 });
}

var home=document.querySelector(".page-home");
if(home){
 var last=readJSON("last",null),rs=document.getElementById("resume");
 if(last&&last.slug&&rs){rs.hidden=false;rs.innerHTML='Вы остановились на странице: <a href="'+esc(last.slug)+'.html#pos='+last.pos+'">'+esc(last.title)+'</a> ('+Math.round(last.pos*100)+'%)'}
 function list(){
  var all=readJSON("bm",{}),ks=Object.keys(all),box=document.getElementById("mine"),ul=document.getElementById("bm-list");
  box.hidden=ks.length===0;ul.innerHTML="";
  ks.forEach(function(k){
   var li=document.createElement("li");
   li.innerHTML='<a href="'+esc(k)+'.html#pos='+all[k].pos+'">'+esc(all[k].title)+' ('+Math.round(all[k].pos*100)+'%)</a><button type="button" data-del="'+esc(k)+'">Удалить</button>';
   ul.appendChild(li);
  });
 }
 document.getElementById("bm-list").addEventListener("click",function(e){
  var k=e.target.getAttribute&&e.target.getAttribute("data-del");if(!k)return;
  var all=readJSON("bm",{});delete all[k];set("bm",JSON.stringify(all));list();
 });
 list();
 var done=readJSON("done",{}),links=document.querySelectorAll(".toc li a"),n=0;
 for(var j=0;j<links.length;j++){
  var href=links[j].getAttribute("href")||"",s=href.replace(/\.html.*$/,"");
  if(done[s]){links[j].classList.add("done");if(links[j].getAttribute("data-reading")==="1")n++}
 }
 var cl=document.getElementById("countline"),tot=parseInt(home.getAttribute("data-reading-count")||"0",10);
 if(cl&&tot)cl.textContent="Прочитано страниц чтения: "+n+" из "+tot+". Отметка ставится сама, когда вы дочитываете страницу.";
 var chips=document.querySelectorAll(".chip"),groups=document.querySelectorAll(".toc-group");
 for(var c=0;c<chips.length;c++)chips[c].addEventListener("click",function(e){
  var f=e.currentTarget.getAttribute("data-filter");
  for(var a=0;a<chips.length;a++)chips[a].setAttribute("aria-pressed",chips[a]===e.currentTarget?"true":"false");
  for(var b=0;b<groups.length;b++){
   var tags=" "+(groups[b].getAttribute("data-group")||"")+" ";
   groups[b].hidden=!(f==="all"||tags.indexOf(" "+f+" ")>-1);
  }
 });
}
})();
