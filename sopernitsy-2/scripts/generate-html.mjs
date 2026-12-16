import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
let src = fs.readFileSync(path.join(root, "src/data/book.ts"), "utf8");

// Strip TS types crudely
src = src.replace(/export type[\s\S]*?^};/gm, "");
src = src.replace(/export const actsMeta =/, "const actsMeta =");
src = src.replace(/export const scenes: Scene\[\] =/, "const scenes =");
src = src.replace(/export const characters: Character\[\] =/, "const characters =");
src = src.replace(/export const malapropisms =/, "const malapropisms =");
src = src.replace(/export const totalPages = scenes\.length;/, "");
// remove type annotations inside objects? book.ts has no inline types except arrays above, should be fine
// Evaluate
const fn = new Function(src + "\nreturn { actsMeta, scenes, characters, malapropisms };");
const { actsMeta, scenes, characters, malapropisms } = fn();

const outDir = path.join(root, "public/soperniki");
fs.mkdirSync(outDir, { recursive: true });

function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }

const css = `
:root{--paper:#faf6ec;--ink:#1c1710;--soft:#4a4033;--muted:#8a7d6b;--line:#e2d5bd;--accent:#7a1f2b;--card:#fffdf7;--read:19px}
[data-theme="sepia"]{--paper:#f6ecd7;--ink:#2b1d0e;--soft:#5a4630;--muted:#9a7f5e;--line:#ddc9a3;--card:#fff8e7}
[data-theme="night"]{--paper:#14110d;--ink:#ece3d0;--soft:#c9bda6;--muted:#8f8471;--line:#332c22;--accent:#e8b4b8;--card:#201b14}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:"PT Serif",Georgia,serif}
a{color:inherit}.wrap{max-width:1180px;margin:0 auto;padding:0 20px}
header.top{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--paper) 90%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.topin{display:flex;align-items:center;justify-content:space-between;height:64px;gap:12px}
.logo{display:flex;gap:12px;align-items:center;text-decoration:none}
.logo b{font-family:"Playfair Display",serif;font-size:22px}
.logo small{display:block;font-family:Inter,sans-serif;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
.badge{width:40px;height:40px;border-radius:12px;background:var(--accent);color:#fff;display:grid;place-items:center;font-weight:900}
nav.main{display:flex;gap:6px;font-family:Inter,sans-serif;font-size:14px}
nav.main a{padding:8px 14px;border-radius:99px;text-decoration:none}nav.main a.on{background:var(--accent);color:#fff}
.btn{font-family:Inter,sans-serif;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:99px;padding:8px 14px;cursor:pointer;font-weight:600}
.btn.primary{background:var(--accent);color:#fff;border-color:var(--accent)}
.layout{display:grid;grid-template-columns:320px 1fr;gap:28px;padding:24px 0 60px}
aside.toc{position:sticky;top:84px;align-self:start;max-height:calc(100vh - 100px);overflow:auto;padding-right:6px}
.toc h2{font-family:"Playfair Display",serif;margin:0 0 12px}
.search{width:100%;padding:10px 14px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--ink);font-family:Inter,sans-serif}
.toc a{display:block;text-decoration:none;border:1px solid var(--line);background:var(--card);border-radius:16px;padding:12px;margin:8px 0}
.toc a.on{background:var(--accent);color:#fff;border-color:var(--accent)}
.toc a b{font-family:"Playfair Display",serif;display:block;line-height:1.2}
.toc a span{font-family:Inter,sans-serif;font-size:11px;opacity:.75;text-transform:uppercase;letter-spacing:.08em}
.acth{display:flex;gap:10px;align-items:center;margin:18px 0 6px;font-family:Inter,sans-serif;font-weight:700}
.acth i{font-family:"Playfair Display",serif;font-style:normal;font-size:28px;color:var(--accent)}
.card{background:var(--card);border:1px solid var(--line);border-radius:28px;padding:28px}
.hero{display:grid;grid-template-columns:1.1fr .9fr;overflow:hidden;padding:0}
.hero .l{padding:36px}.hero .r{min-height:300px;background:url("/images/bath-cover.jpg") center/cover}
h1{font-family:"Playfair Display",serif;font-size:56px;line-height:.95;margin:12px 0}
.kicker{font-family:Inter,sans-serif;font-size:11px;font-weight:800;letter-spacing:.25em;text-transform:uppercase;color:var(--accent)}
.lead{font-size:18px;line-height:1.7;color:var(--soft)}
.quotebox{background:var(--accent);color:#fff;border-radius:24px;padding:24px;margin:24px 0}
.quotebox blockquote{font-family:"Playfair Display",serif;font-size:22px;line-height:1.3;margin:10px 0}
.reading{font-size:var(--read);line-height:1.85;max-width:68ch;margin:0 auto}
.reading p{margin:0 0 1.3em}.reading p:first-of-type::first-letter{font-family:"Playfair Display",serif;font-weight:900;font-size:3.2em;float:left;line-height:.85;margin:.06em .14em 0 0;color:var(--accent)}
.meta{display:flex;flex-wrap:wrap;gap:8px;font-family:Inter,sans-serif;font-size:13px;margin:16px 0}
.meta span{border:1px solid var(--line);border-radius:99px;padding:6px 12px}
.toolbar{position:sticky;top:72px;z-index:40;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;background:color-mix(in srgb,var(--card) 92%,transparent);backdrop-filter:blur(10px);border:1px solid var(--line);border-radius:99px;padding:8px 10px;margin:16px 0;font-family:Inter,sans-serif}
.pn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px}
.pn a{border:1px solid var(--line);background:var(--card);border-radius:24px;padding:18px;text-decoration:none}
.pn a b{font-family:"Playfair Display",serif;display:block;font-size:20px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}
.grid3 div{border:1px solid var(--line);border-radius:20px;padding:16px;background:var(--card)}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.chargrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.char{border:1px solid var(--line);background:var(--card);border-radius:20px;padding:16px}
.avatar{width:44px;height:44px;border-radius:50%;color:#fff;display:grid;place-items:center;font-family:"Playfair Display",serif;font-weight:900}
footer{border-top:1px solid var(--line);padding:28px 0;font-family:Inter,sans-serif;font-size:13px;color:var(--muted)}
#bar{position:fixed;top:0;left:0;height:4px;background:var(--accent);z-index:99;width:0}
#toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--accent);color:#fff;padding:10px 18px;border-radius:99px;font-family:Inter,sans-serif;font-size:14px;display:none;z-index:99}
@media(max-width:900px){.layout{grid-template-columns:1fr}aside.toc{position:static;max-height:none}.hero{grid-template-columns:1fr}h1{font-size:42px}nav.main{display:none}.grid3,.grid2,.chargrid,.pn{grid-template-columns:1fr}}
`;

const js = `
const $=s=>document.querySelector(s);
function load(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
let theme=load("rivals:theme","paper"),fs=load("rivals:font",19);
function apply(){document.documentElement.setAttribute("data-theme",theme);document.documentElement.style.setProperty("--read",fs+"px");document.querySelectorAll("[data-theme-btn]").forEach(b=>b.classList.toggle("primary",b.dataset.themeBtn===theme));const f=$("#fs");if(f)f.textContent=fs+"px"}
document.querySelectorAll("[data-theme-btn]").forEach(b=>b.onclick=()=>{theme=b.dataset.themeBtn;save("rivals:theme",theme);apply()});
const fm=$("#fminus"),fp=$("#fplus");if(fm)fm.onclick=()=>{fs=Math.max(16,fs-1);save("rivals:font",fs);apply()};if(fp)fp.onclick=()=>{fs=Math.min(24,fs+1);save("rivals:font",fs);apply()};
apply();
window.addEventListener("scroll",()=>{const h=document.documentElement;const t=h.scrollHeight-h.clientHeight;$("#bar").style.width=(t>0?(h.scrollTop/t*100):0)+"%"});
const search=$("#search");if(search)search.oninput=()=>{const q=search.value.toLowerCase();document.querySelectorAll(".toc a").forEach(a=>{a.style.display=a.textContent.toLowerCase().includes(q)?"":"none"})};
function toast(m){const t=$("#toast");t.textContent=m;t.style.display="block";setTimeout(()=>t.style.display="none",2000)}
const bm=$("#bookmark");if(bm){const slug=bm.dataset.slug;let marks=load("rivals:bookmarks",[]);function upd(){bm.textContent=marks.includes(slug)?"✓ В закладках":"Закладка"}upd();bm.onclick=()=>{marks=marks.includes(slug)?marks.filter(x=>x!==slug):[...marks,slug];save("rivals:bookmarks",marks);upd();toast(marks.includes(slug)?"Добавлено в закладки":"Закладка убрана")}}
const sh=$("#share");if(sh)sh.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);toast("Ссылка скопирована")}catch(e){toast(location.href)}};
const pr=$("#print");if(pr)pr.onclick=()=>window.print();
document.addEventListener("keydown",e=>{if(e.target.tagName==="INPUT")return;if(e.key==="ArrowRight"){const n=$("#nextlink");if(n)location.href=n.href}if(e.key==="ArrowLeft"){const p=$("#prevlink");if(p)location.href=p.href}});
`;

function tocHTML(currentSlug){
  let h = `<h2>Оглавление</h2><input id="search" class="search" placeholder="Найти сцену или героя…">`;
  h += `<a href="prolog.html" class="${currentSlug==="prolog"?"on":""}"><span>Вступление</span><b>Пролог и предисловие</b></a>`;
  for(const act of actsMeta){
    h += `<div class="acth"><i>${act.n}</i><span>Акт ${act.n} · ${esc(act.title)}</span></div>`;
    for(const s of scenes.filter(x=>x.act===act.n)){
      h += `<a href="${s.slug}.html" class="${currentSlug===s.slug?"on":""}"><span>Сцена ${s.sceneNo} · ${esc(s.place)}</span><b>${esc(s.title)}</b></a>`;
    }
  }
  h += `<a href="characters.html" class="${currentSlug==="characters"?"on":""}"><span>Словарь</span><b>Герои и малапропизмы</b></a>`;
  h += `<a href="about.html" class="${currentSlug==="about"?"on":""}"><span>О пьесе</span><b>Шеридан и Бат, 1775</b></a>`;
  h += `<a href="index.html"><span>Главная</span><b>Обложка и начало чтения</b></a>`;
  return h;
}

function pageHTML({slug, title, body, current}){
  return `<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — Соперники · Шеридан</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;0,900;1,500&family=PT+Serif:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body><div id="bar"></div><header class="top"><div class="wrap topin"><a class="logo" href="index.html"><span class="badge">С</span><span><b>Соперники</b><small>Шеридан · 1775 · Бат</small></span></a><nav class="main"><a href="index.html" class="${current==="home"?"on":""}">Главная</a><a href="prolog.html" class="${current==="read"?"on":""}">Читать</a><a href="characters.html" class="${current==="characters"?"on":""}">Герои</a><a href="about.html" class="${current==="about"?"on":""}">О пьесе</a></nav><div style="display:flex;gap:6px"><button class="btn" data-theme-btn="paper">Светлая</button><button class="btn" data-theme-btn="sepia">Сепия</button><button class="btn" data-theme-btn="night">Ночь</button></div></div></header><div class="wrap layout"><aside class="toc">${tocHTML(slug)}</aside><main>${body}</main></div><footer><div class="wrap">Ричард Бринсли Шеридан — Соперники. Комедия в пяти действиях. Издание для удобного чтения: сцены, герои, закладки и темы сохраняются в браузере.</div></footer><div id="toast"></div><script>${js}</script></body></html>`;
}

// index
{
  const body = `<section class="card hero"><div class="l"><p class="kicker">Комедия в пяти действиях · 1775</p><h1>Соперники</h1><p style="font-family:'Playfair Display',serif;font-style:italic;font-size:20px">The Rivals · Richard Brinsley Sheridan</p><p class="lead">Один капитан, два имени. Богатая наследница, влюблённая в бедного офицера, который на самом деле — сын баронета. Тётка, которая путает слова, но влюблена в ирландца. И Бат, где все встречаются на параде — и никто никого не узнаёт.</p><div class="quotebox"><blockquote>«Главный соперник человека — он сам».</blockquote><small>— Джулия, эпилог</small></div><p><a class="btn primary" href="prolog.html">Начать чтение →</a> <a class="btn" href="characters.html">Кто есть кто</a></p><div class="grid3"><div><b style="font-family:'Playfair Display',serif;font-size:28px">5</b><br><small>актов</small></div><div><b style="font-family:'Playfair Display',serif;font-size:28px">14</b><br><small>сцен</small></div><div><b style="font-family:'Playfair Display',serif;font-size:28px">12</b><br><small>героев</small></div></div></div><div class="r"></div></section>
  <h2 style="font-family:'Playfair Display',serif;font-size:32px;margin:28px 0 12px">Пять актов — четырнадцать сцен</h2>
  ${actsMeta.map(act=>`<section class="card" style="margin:12px 0"><h3 style="font-family:'Playfair Display',serif;margin:0 0 6px">Акт ${act.n} · ${esc(act.title)}</h3><p style="color:var(--soft)">${esc(act.desc)}</p><div class="grid2">${scenes.filter(s=>s.act===act.n).map(s=>`<a href="${s.slug}.html" style="border:1px solid var(--line);border-radius:16px;padding:14px;text-decoration:none"><small style="text-transform:uppercase;letter-spacing:.08em;color:var(--muted)">Сцена ${s.sceneNo} · ${esc(s.place)}</small><b style="font-family:'Playfair Display',serif;display:block;font-size:18px">${esc(s.title)}</b><small>${esc(s.characters.join(" · "))}</small></a>`).join("")}</div></section>`).join("")}
  <section class="card" style="margin-top:16px"><h2 style="font-family:'Playfair Display',serif;margin:0 0 12px">Герои</h2><div class="chargrid">${characters.slice(0,6).map(c=>`<div class="char"><div class="avatar" style="background:${c.color}">${esc(c.name[0])}</div><b style="font-family:'Playfair Display',serif;display:block;margin-top:8px">${esc(c.name)}</b><small style="color:var(--accent)">${esc(c.role)}</small><p style="color:var(--soft)">${esc(c.desc)}</p></div>`).join("")}</div><p><a class="btn" href="characters.html">Все герои →</a></p></section>`;
  fs.writeFileSync(path.join(outDir,"index.html"), pageHTML({slug:"home", title:"Соперники — Ричард Бринсли Шеридан", body, current:"home"}));
}

// scenes
scenes.forEach((s, idx)=>{
  const prev = idx>0?scenes[idx-1]:null;
  const next = idx<scenes.length-1?scenes[idx+1]:null;
  const body = `<p style="font-family:Inter,sans-serif;font-size:12px;text-transform:uppercase;letter-spacing:.15em;color:var(--muted)"><a href="index.html">Главная</a> / ${s.act===0?"Вступление":`Акт ${s.act}`} / <span style="color:var(--accent)">${esc(s.title)}</span></p>
  <section class="card" style="margin-top:12px"><p class="kicker">${s.act===0?"Вступление":`Акт ${s.act} · ${esc(s.actTitle)} · Сцена ${s.sceneNo}`}</p><h1 style="font-size:44px">${esc(s.title)}</h1><div class="meta"><span>📍 ${esc(s.place)}</span><span>🕐 ${esc(s.time)}</span><span>👥 ${s.characters.length} героя</span><span>Страница ${idx+1} из ${scenes.length}</span></div><p>${s.characters.map(c=>`<a href="characters.html" style="display:inline-block;border:1px solid var(--line);border-radius:99px;padding:4px 10px;margin:2px;font-family:Inter,sans-serif;font-size:12px;text-decoration:none">${esc(c)}</a>`).join("")}</p></section>
  <div class="toolbar"><span><button class="btn" id="fminus">A−</button> <span id="fs">19px</span> <button class="btn" id="fplus">A+</button></span><span><button class="btn" id="bookmark" data-slug="${s.slug}">Закладка</button> <button class="btn" id="share">Поделиться</button> <button class="btn" id="print">Печать</button></span></div>
  <section class="card"><div class="reading">${s.summary.map(p=>`<p>${esc(p)}</p>`).join("")}</div>
  <div class="quotebox"><small>${esc(s.quote.speaker)}</small><blockquote>${esc(s.quote.text)}</blockquote><small>${esc(s.quote.note)}</small></div>
  ${s.malaprop?`<div style="border:2px dashed var(--accent);border-radius:20px;padding:18px;margin:16px 0"><p class="kicker">Малапропизм</p><p style="font-family:'Playfair Display',serif;font-size:18px"><b>«${esc(s.malaprop.wrong)}»</b></p><p><b>Правильно:</b> ${esc(s.malaprop.right)}</p><p style="color:var(--soft)">${esc(s.malaprop.explain)}</p></div>`:""}
  <div style="border:1px solid var(--line);border-radius:20px;padding:18px"><p class="kicker">Что важно запомнить</p><ol>${s.takeaway.map(t=>`<li style="margin:6px 0;line-height:1.6">${esc(t)}</li>`).join("")}</ol></div>
  </section>
  <nav class="pn">${prev?`<a id="prevlink" href="${prev.slug}.html"><small>← Предыдущая сцена</small><b>${esc(prev.title)}</b></a>`:`<span></span>`}${next?`<a id="nextlink" href="${next.slug}.html" style="text-align:right"><small>Следующая сцена →</small><b>${esc(next.title)}</b></a>`:`<a href="characters.html" style="text-align:right;background:var(--accent);color:#fff"><small>Финал</small><b>Герои и словарь</b></a>`}</nav><p style="text-align:center;font-family:Inter,sans-serif;font-size:12px;color:var(--muted)">Совет: листайте стрелками ← →</p>`;
  fs.writeFileSync(path.join(outDir, s.slug+".html"), pageHTML({slug:s.slug, title:s.title, body, current:"read"}));
});

// characters
{
  const body = `<p style="font-family:Inter,sans-serif;font-size:12px;text-transform:uppercase;letter-spacing:.15em;color:var(--muted)"><a href="index.html">Главная</a> / <span style="color:var(--accent)">Герои</span></p><section class="card" style="margin-top:12px"><p class="kicker">Действующие лица</p><h1 style="font-size:44px">Герои и словарь</h1><p class="lead">Двенадцать персонажей, два имени у главного героя и тётка, которая путает слова.</p></section><div class="chargrid" style="margin-top:16px">${characters.map(c=>`<div class="char"><div class="avatar" style="background:${c.color}">${esc(c.name[0])}</div><b style="font-family:'Playfair Display',serif;display:block;margin-top:8px;font-size:18px">${esc(c.name)}</b><small style="color:var(--accent)">${esc(c.role)} · ${esc(c.trait)}</small><p style="color:var(--soft)">${esc(c.desc)}</p><blockquote style="border-left:3px solid var(--accent);padding-left:10px;font-style:italic">${esc(c.quote)}</blockquote></div>`).join("")}</div><section class="card" style="margin-top:16px"><h2 style="font-family:'Playfair Display',serif">Малапропизмы миссис Малапроп</h2><div class="grid2">${malapropisms.map(m=>`<div class="char"><b style="font-family:'Playfair Display',serif">«${esc(m.wrong)}»</b><p><b style="color:var(--accent)">Правильно:</b> ${esc(m.right)}</p><p style="color:var(--soft)">${esc(m.explain)}</p></div>`).join("")}</div></section>`;
  fs.writeFileSync(path.join(outDir,"characters.html"), pageHTML({slug:"characters", title:"Герои и словарь", body, current:"characters"}));
}

// about
{
  const body = `<p style="font-family:Inter,sans-serif;font-size:12px;text-transform:uppercase;letter-spacing:.15em;color:var(--muted)"><a href="index.html">Главная</a> / <span style="color:var(--accent)">О пьесе</span></p><section class="card" style="margin-top:12px"><p class="kicker">Ричард Бринсли Шеридан · 1751–1816</p><h1 style="font-size:44px">О пьесе «Соперники»</h1><p class="lead">Комедия нравов, которая сделала двадцатитрёхлетнего Шеридана знаменитым, а слово «малапропизм» — общеупотребительным.</p></section><div class="grid2" style="margin-top:16px"><section class="card"><h2 style="font-family:'Playfair Display',serif">Шеридан и Бат</h2><div class="reading"><p>Ричард Бринсли Шеридан родился в Дублине. В юности он жил в Бате — модном курорте с водами. Именно Бат стал местом действия его первой пьесы.</p><p>Премьера «Соперников» — 17 января 1775 года в театре Ковент-Гарден. Публика сначала приняла комедию прохладно, но после доработок она стала классикой.</p><p>Шеридан высмеивает сентиментальные романы, отцовскую власть, ревность и дуэли — но делает это нежно: его герои сами себе мешают.</p></div></section><section><div class="card"><h3 style="font-family:'Playfair Display',serif">Факты</h3><ul style="line-height:1.8"><li><b>Премьера:</b> 17 января 1775, Ковент-Гарден</li><li><b>Место:</b> Бат</li><li><b>Время:</b> пять часов</li><li><b>Жанр:</b> комедия нравов в пяти действиях</li><li><b>Малапропизм:</b> слово от имени миссис Малапроп</li></ul></div><div class="quotebox" style="margin-top:12px"><b style="font-family:'Playfair Display',serif;font-size:20px">Как читать</b><p>Начните с пролога, затем идите по актам. Каждая сцена — отдельная страница.</p><a class="btn" href="prolog.html" style="background:#fff;color:var(--accent)">Начать с пролога</a></div></section></div>`;
  fs.writeFileSync(path.join(outDir,"about.html"), pageHTML({slug:"about", title:"О пьесе и Шеридане", body, current:"about"}));
}

console.log(`Generated ${scenes.length + 3} html files in ${outDir}`);
console.log(fs.readdirSync(outDir).join("\n"));
