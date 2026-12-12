/* Приключения Шерлока Холмса — оболочка чтения:
   оформление, навигация, лента прогресса, закладки, оглавление. */
(function () {
  'use strict';

  var BOOK = window.BOOK || { stories: [] };
  var doc = document, root = doc.documentElement;
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var story = null, part = null, pi = -1;
  (BOOK.stories || []).forEach(function (s) {
    s.parts.forEach(function (p, i) {
      if (p.file.toLowerCase() === file) { story = s; part = p; pi = i; }
    });
  });
  var isStory = !!story;
  var base = isStory ? '../' : '';
  var LABELS = {
    'index.html': 'Оглавление', 'author.html': 'Об авторе', 'characters.html': 'Герои и места',
    'about.html': 'О книге', 'bookmarks.html': 'Закладки'
  };

  /* ---------- хранилище ---------- */
  var KEY = 'sh1892.';
  function get(k, d) {
    try { var v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
  function set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- настройки ---------- */
  var SIZES = [17, 19, 21, 23, 26, 29], WIDTHS = ['54ch', '64ch', '76ch'];
  var DEF = { theme: '', size: 2, font: 'serif', width: 1, justify: true };
  var S = Object.assign({}, DEF, get('settings', {}));
  if (!S.theme) S.theme = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'paper';
  if (!(S.size >= 0 && S.size < SIZES.length)) S.size = 2;
  if (!(S.width >= 0 && S.width < WIDTHS.length)) S.width = 1;

  /* ---------- стили ---------- */
  var CSS = `
:root{--serif:Georgia,"Iowan Old Style","PT Serif","Noto Serif","Times New Roman",serif;--sans:"Inter","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;--font:var(--serif);--fs:21px;--lh:1.72;--measure:64ch;--align:justify;--pad:clamp(18px,5vw,40px);--paper:#f5f0e6;--paper2:#ebe4d5;--card:#fbf8f1;--ink:#201b15;--ink2:#574e43;--ink3:#8a7f71;--line:#d9ceba;--accent:#8b2e2a;--on-accent:#fff8ee;--shadow:0 1px 2px rgba(40,30,10,.06),0 10px 30px rgba(40,30,10,.1)}
html[data-theme=sepia]{--paper:#e9dab8;--paper2:#dfcda5;--card:#f0e4c6;--ink:#2a2117;--ink2:#5c4e3a;--ink3:#887860;--line:#ccb88d;--accent:#7a3a1b;--on-accent:#fff4e0}
html[data-theme=night]{--paper:#14161a;--paper2:#1c1f24;--card:#1b1e23;--ink:#e2ddd2;--ink2:#a8a296;--ink3:#7a756b;--line:#2d3138;--accent:#d98b6b;--on-accent:#14161a;--shadow:0 1px 2px rgba(0,0,0,.5),0 10px 30px rgba(0,0,0,.4)}
html[data-font=sans]{--font:var(--sans)}
*{box-sizing:border-box}
[hidden]{display:none!important}
html{font-size:16px;-webkit-text-size-adjust:100%;scroll-padding-top:76px}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--font);font-size:min(var(--fs),5.6vw);line-height:var(--lh);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;transition:background-color .25s,color .25s}
a{color:inherit;text-decoration-color:var(--line);text-underline-offset:.18em}
a:hover{color:var(--accent)}
::selection{background:rgba(139,46,42,.2)}
button{font-family:inherit}
.static-nav{display:none}
.rb-skip{position:absolute;left:-9999px;top:0;z-index:100;background:var(--accent);color:var(--on-accent);padding:10px 14px;border-radius:0 0 10px 0;font:600 14px var(--sans)}
.rb-skip:focus{left:0}

/* текст */
.prose{max-width:calc(var(--measure) + 2 * var(--pad));margin:0 auto;padding:92px var(--pad) 8px;font-size:inherit;line-height:var(--lh);hyphens:auto;-webkit-hyphens:auto;text-align:var(--align);overflow-wrap:break-word}
.prose p{margin:0 0 .85em;text-indent:1.5em}
.prose p:first-of-type,.prose .no-indent{text-indent:0}
.prose p.lead::first-letter{float:left;font-size:3.35em;line-height:.84;padding:.08em .1em 0 0;color:var(--accent);font-weight:600}
.prose::after{content:"· · ·";display:block;text-align:center;color:var(--ink3);letter-spacing:.5em;margin:1.6em 0 0;text-indent:.5em}
.prose .sig{text-align:right;text-indent:0;font-style:italic;margin-top:-.4em}
.prose .footnote{font-size:.8em;line-height:1.5;color:var(--ink3);text-indent:0;margin:2.2em 0 0;padding-top:1em;border-top:1px solid var(--line)}
.prose h2{font-size:1.1em;line-height:1.3;margin:2.2em 0 .7em;font-weight:600;text-align:left}
.prose .scene{margin:0 0 1.4em;padding:1em 1.2em;border-left:3px solid var(--accent);background:var(--card);border-radius:0 14px 14px 0;font-style:italic;color:var(--ink2)}
.prose .scene p{margin:0 0 .6em;text-indent:0}
.prose .scene p:last-child{margin-bottom:0}
.prose .cast{list-style:none;margin:0 0 1em;padding:0;font-size:.92em;color:var(--ink2)}
.prose .cast li{padding:.3em 0;border-bottom:1px solid var(--line)}
.prose .cast li:last-child{border-bottom:0}
.prose .cast b{color:var(--ink);font-weight:600}
.prose.plain{text-align:left}
.prose.plain::after{content:none}
.prose.plain p{text-indent:0}
.prose.plain p.lead::first-letter{float:none;font-size:inherit;line-height:inherit;padding:0;color:inherit;font-weight:inherit}
.chapter-head{margin:0 0 2.1em;text-align:center}
.eyebrow{font:600 .72rem/1.4 var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--accent);margin:0 0 .9em;text-indent:0}
.chapter-head h1{font-size:clamp(1.9rem,5vw,2.9rem);line-height:1.12;margin:0 0 .35em;font-weight:600;letter-spacing:-.01em;text-wrap:balance}
.chapter-sub{font-size:1.05em;color:var(--ink2);font-style:italic;margin:0;text-indent:0}
.chapter-rule{width:64px;height:2px;background:var(--accent);margin:1.4em auto 0;opacity:.7}

/* верхняя панель */
.rb-top{position:fixed;inset:0 0 auto 0;z-index:50;height:52px;display:flex;align-items:center;gap:4px;padding:0 10px;background:var(--paper);background:color-mix(in srgb,var(--paper) 88%,transparent);-webkit-backdrop-filter:saturate(1.4) blur(10px);backdrop-filter:saturate(1.4) blur(10px);border-bottom:1px solid var(--line);font-family:var(--sans);font-size:14px}
.rb-btn{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:var(--ink2);height:38px;min-width:38px;padding:0 10px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;font:inherit;text-decoration:none}
.rb-btn:hover{background:var(--paper2);color:var(--ink)}
.rb-btn svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.rb-btn.on{color:var(--accent)}
.rb-aa{font-weight:600;font-size:15px}
.rb-title{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;line-height:1.2;padding:4px 6px;text-decoration:none;color:var(--ink)}
.rb-title:hover{color:var(--ink)}
.rb-title b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rb-title span{font-size:12px;color:var(--ink3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rb-time{font-size:12px;color:var(--ink3);white-space:nowrap;padding:0 8px;font-variant-numeric:tabular-nums}
.rb-bar{position:absolute;left:0;bottom:-1px;height:2px;width:100%;pointer-events:none}
.rb-bar i{display:block;height:100%;width:0;background:var(--accent)}

/* оглавление */
body.rb-open{overflow:hidden}
.rb-backdrop{position:fixed;inset:0;z-index:60;background:rgba(20,16,10,.4);opacity:0;pointer-events:none;transition:opacity .2s}
.rb-drawer{position:fixed;z-index:70;top:0;bottom:0;left:0;width:min(390px,90vw);background:var(--card);border-right:1px solid var(--line);transform:translateX(-102%);transition:transform .25s cubic-bezier(.2,.7,.2,1);display:flex;flex-direction:column;font-family:var(--sans);font-size:14px;box-shadow:var(--shadow);visibility:hidden}
body.rb-open .rb-drawer{transform:none;visibility:visible}
body.rb-open .rb-backdrop{opacity:1;pointer-events:auto}
.rb-drawer header{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 10px 18px;border-bottom:1px solid var(--line)}
.rb-drawer h2{margin:0;font:600 12px/1.3 var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--ink3)}
.rb-toc{overflow:auto;padding:6px 10px 16px;flex:1;-webkit-overflow-scrolling:touch}
.rb-toc details{border-bottom:1px solid var(--line)}
.rb-toc summary{list-style:none;cursor:pointer;display:flex;gap:10px;align-items:baseline;padding:11px 8px;border-radius:8px}
.rb-toc summary::-webkit-details-marker{display:none}
.rb-toc summary:hover{background:var(--paper2)}
.rb-toc .n{font-variant-numeric:tabular-nums;color:var(--accent);font-weight:700;min-width:1.5em}
.rb-toc .t{flex:1}
.rb-toc .done{color:var(--ink3);font-size:12px;font-variant-numeric:tabular-nums}
.rb-toc ol{list-style:none;margin:0 0 8px;padding:0 0 0 32px}
.rb-toc ol a{display:flex;gap:8px;padding:7px 8px;border-radius:8px;text-decoration:none;color:var(--ink2);line-height:1.35}
.rb-toc ol a:hover{background:var(--paper2);color:var(--ink)}
.rb-toc ol a.cur{background:rgba(139,46,42,.12);color:var(--ink);font-weight:600}
.rb-toc .ck{flex:none;width:16px;height:16px;color:var(--accent);margin-top:1px}
.rb-toc .ck svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.rb-drawer footer{padding:10px 12px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:2px 4px}
.rb-drawer footer a{text-decoration:none;color:var(--ink2);padding:6px 8px;border-radius:8px}
.rb-drawer footer a:hover{background:var(--paper2);color:var(--ink)}

/* настройки */
.rb-pop{position:fixed;z-index:80;top:60px;right:10px;width:min(330px,calc(100vw - 20px));max-height:calc(100vh - 76px);overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);padding:6px 14px 10px;font-family:var(--sans);font-size:14px;display:none}
.rb-pop.open{display:block}
.rb-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0}
.rb-row + .rb-row{border-top:1px solid var(--line)}
.rb-lab{color:var(--ink2);font-size:13px}
.rb-seg{display:inline-flex;align-items:center;background:var(--paper2);border-radius:9px;padding:3px;gap:2px}
.rb-seg button{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:var(--ink2);font-size:13px;line-height:1;padding:7px 10px;border-radius:7px;cursor:pointer}
.rb-seg button:hover{color:var(--ink)}
.rb-seg button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.14)}
.rb-val{min-width:44px;text-align:center;font-size:12px;color:var(--ink3);font-variant-numeric:tabular-nums}
.rb-sw{width:24px;height:24px;padding:0;border-radius:50%;border:2px solid var(--line)}
.rb-sw[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 2px var(--card),0 0 0 4px var(--accent)}
.rb-link{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:var(--accent);font:500 13px var(--sans);cursor:pointer;padding:4px 0;text-decoration:underline;text-underline-offset:.2em}

/* навигация внизу */
.pager{max-width:calc(var(--measure) + 2 * var(--pad));margin:0 auto;padding:22px var(--pad) 72px;display:grid;grid-template-columns:1fr 1fr;gap:14px;font-family:var(--sans)}
.pager a{display:block;padding:16px 18px;border:1px solid var(--line);border-radius:14px;text-decoration:none;background:var(--card);transition:border-color .15s,transform .15s;color:var(--ink)}
.pager a:hover{border-color:var(--accent);transform:translateY(-1px);color:var(--ink)}
.pager .dir{display:block;font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3);margin-bottom:6px}
.pager .ttl{display:block;font-size:16px;font-weight:600;line-height:1.3}
.pager .next{text-align:right}
@media (max-width:560px){.pager{grid-template-columns:1fr}.pager .next{text-align:left}.rb-time{display:none}}

/* сообщение */
.rb-toast{position:fixed;z-index:55;left:50%;bottom:22px;transform:translate(-50%,16px);background:var(--ink);color:var(--paper);border-radius:999px;padding:8px 10px 8px 18px;font:500 14px/1.2 var(--sans);box-shadow:var(--shadow);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;display:flex;gap:6px;align-items:center;max-width:calc(100vw - 24px)}
.rb-toast.show{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.rb-toast span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rb-toast button{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:inherit;font:600 14px var(--sans);cursor:pointer;padding:8px 10px;border-radius:999px;white-space:nowrap}
.rb-toast button:hover{background:rgba(128,128,128,.25)}

/* обычные страницы */
.page{max-width:1080px;margin:0 auto;padding:88px var(--pad) 56px}
.page.narrow{max-width:780px}
.page h1{font-size:clamp(2rem,5vw,3.1rem);line-height:1.08;margin:0 0 .35em;letter-spacing:-.015em;text-wrap:balance}
.page h2{font-size:1.5rem;line-height:1.2;margin:2.1em 0 .5em}
.page h3{font-size:1.15rem;line-height:1.25;margin:1.5em 0 .3em}
.page p{margin:0 0 1em}
.page .lede{font-size:1.15rem;color:var(--ink2);max-width:62ch}
.page blockquote{margin:1.6em 0;padding:.2em 0 .2em 1.2em;border-left:3px solid var(--accent);font-style:italic;color:var(--ink2)}
.page ul,.page ol{margin:0 0 1em;padding-left:1.3em}
.page li{margin:.3em 0}
.crumbs{font:13px var(--sans);color:var(--ink3);margin-bottom:18px}
.crumbs a{text-decoration:none}
.sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin:56px 0 18px;border-bottom:1px solid var(--line);padding-bottom:10px}
.sec-head h2{margin:0;font-size:1.35rem}
.sec-head span{font:13px var(--sans);color:var(--ink3)}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}
.card{border:1px solid var(--line);border-radius:16px;padding:18px 20px;background:var(--card)}
a.card{display:block;text-decoration:none;color:inherit;transition:border-color .15s}
a.card:hover{border-color:var(--accent);color:inherit}
a.card:hover h3{color:var(--accent)}
.card h3{margin:0 0 4px;font-size:1.1rem}
.card p{margin:0;color:var(--ink2);font-size:.95rem}
.dl{display:grid;grid-template-columns:max-content 1fr;gap:8px 20px;margin:0 0 1.4em}
.dl dt{font:600 12.5px/1.6 var(--sans);color:var(--ink3);letter-spacing:.04em;text-transform:uppercase}
.dl dd{margin:0}
.table{width:100%;border-collapse:collapse;font-size:.95rem;margin:0 0 1.4em}
.table th,.table td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}
.table th{font:600 12.5px var(--sans);color:var(--ink3);letter-spacing:.04em;text-transform:uppercase}
.site-foot{max-width:1080px;margin:0 auto;padding:26px var(--pad) 48px;border-top:1px solid var(--line);font:13px/1.7 var(--sans);color:var(--ink3);display:flex;flex-wrap:wrap;gap:6px 20px}
.site-foot a{text-decoration:none}
.btn{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;background:var(--accent);color:var(--on-accent);font:600 14px/1.2 var(--sans);text-decoration:none;border:1px solid transparent;cursor:pointer}
.btn:hover{color:var(--on-accent);filter:brightness(1.08)}
.btn.ghost{background:transparent;color:var(--ink);border-color:var(--line)}
.btn.ghost:hover{color:var(--ink);border-color:var(--accent);filter:none}
.prog{display:none;align-items:center;gap:12px;font:13px var(--sans);color:var(--ink3)}
.js .prog{display:flex}
.prog b{font-weight:500}
.prog .track{flex:1;height:4px;border-radius:2px;background:var(--paper2);overflow:hidden;min-width:60px}
.prog .track i{display:block;height:100%;width:0;background:var(--accent);transition:width .3s}
.prog.big{margin:0 0 22px;font-size:14px}

/* каталог */
.hero{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(200px,.65fr);gap:48px;align-items:center;margin-bottom:20px}
.hero h1{font-size:clamp(2.3rem,5.6vw,3.7rem);line-height:1.04;margin:.15em 0 .3em;letter-spacing:-.018em;text-wrap:balance}
.hero .by{font-size:1.15rem;color:var(--ink2);margin:0 0 1.1em}
.hero .lede{margin-bottom:1.4em}
.stats{display:flex;flex-wrap:wrap;gap:8px 26px;margin:0 0 1.6em;padding:0;list-style:none;font:14px var(--sans);color:var(--ink2)}
.stats b{display:block;font-size:1.5rem;line-height:1.1;color:var(--ink);font-family:var(--font);font-weight:600}
.cover{aspect-ratio:3/4;max-width:290px;width:100%;margin:0 auto;border-radius:5px 14px 14px 5px;background:linear-gradient(140deg,hsl(var(--h,8) 36% 30%),hsl(var(--h,8) 46% 17%));color:#f4ead6;padding:26px 24px 24px 30px;display:flex;flex-direction:column;justify-content:space-between;position:relative;box-shadow:inset 7px 0 0 rgba(0,0,0,.28),inset 8px 0 0 rgba(255,255,255,.1),0 20px 44px rgba(30,20,10,.28)}
.cover::after{content:"";position:absolute;inset:12px 12px 12px 20px;border:1px solid rgba(244,234,214,.32);border-radius:2px 9px 9px 2px;pointer-events:none}
.cover .ca{font:600 11px/1.4 var(--sans);letter-spacing:.18em;text-transform:uppercase;opacity:.8}
.cover .ct{font-size:1.55rem;line-height:1.12;font-weight:600}
.cover .cy{font:12px var(--sans);letter-spacing:.1em;opacity:.75;margin-top:8px}
.quote{margin:40px 0 0;padding:22px 26px;border:1px solid var(--line);border-radius:16px;background:var(--card);font-style:italic;color:var(--ink2)}
.quote p{margin:0 0 8px;font-size:1.08rem}
.quote cite{font:13px var(--sans);font-style:normal;color:var(--ink3)}
.continue{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin:26px 0 0;padding:18px 22px;border:1px solid var(--accent);border-radius:16px;background:var(--card)}
.continue .cl{font:600 11.5px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
.continue .ct{font-size:1.15rem;font-weight:600;line-height:1.25}
.continue .cs{font:13px var(--sans);color:var(--ink3)}
.continue .btn{margin-left:auto}
.stories{display:grid;gap:18px}
.story{display:grid;grid-template-columns:104px minmax(0,1fr);gap:24px;padding:22px;border:1px solid var(--line);border-radius:18px;background:var(--card)}
.tile{aspect-ratio:3/4;border-radius:4px 10px 10px 4px;background:linear-gradient(140deg,hsl(var(--h,8) 38% 33%),hsl(var(--h,8) 48% 19%));color:#f4ead6;display:grid;place-items:center;position:relative;box-shadow:inset 5px 0 0 rgba(0,0,0,.25)}
.tile b{position:absolute;left:11px;top:7px;font:700 12px var(--sans);opacity:.8}
.tile svg{width:42px;height:42px;stroke:currentColor;fill:none;stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round;margin-top:10px}
.story h3{margin:0 0 3px;font-size:1.5rem;line-height:1.18}
.story h3 a{text-decoration:none}
.story .meta{font:13px/1.5 var(--sans);color:var(--ink3);margin:0 0 10px}
.story .syn{margin:0 0 12px;color:var(--ink2);max-width:70ch}
.parts{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:1px}
.parts a{display:flex;gap:12px;align-items:baseline;padding:7px 10px;margin:0 -10px;border-radius:9px;text-decoration:none}
.parts a:hover{background:var(--paper2);color:var(--ink)}
.parts .pn{font:600 11.5px var(--sans);color:var(--accent);letter-spacing:.08em;min-width:5.4em;text-transform:uppercase}
.parts .pt{flex:1}
.parts .st{font:12px var(--sans);color:var(--ink3)}
.parts .st.ok{color:var(--accent)}
.story-foot{display:flex;align-items:center;gap:16px}
.story-foot .prog{flex:1}
.notes{font-size:.95rem;color:var(--ink2)}
@media (max-width:720px){.hero{grid-template-columns:1fr;gap:28px}.cover{max-width:220px;order:-1}.story{grid-template-columns:1fr;gap:14px;padding:18px}.tile{width:72px}.story-foot{flex-wrap:wrap}.continue .btn{margin-left:0}}

/* закладки */
.mark{border:1px solid var(--line);border-radius:16px;padding:18px 20px;background:var(--card);margin:0 0 14px}
.mk-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin-bottom:8px}
.mk-n{font:600 11.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--accent)}
.mk-head h3{margin:0;font-size:1.2rem}
.mk-p{font:13px var(--sans);color:var(--ink3)}
.mk-x{margin:0 0 14px;color:var(--ink2);font-style:italic}
.mk-foot{display:flex;align-items:center;gap:18px}
.empty{padding:34px 24px;border:1px dashed var(--line);border-radius:16px;text-align:center;color:var(--ink3)}

@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
@media print{.rb-top,.rb-drawer,.rb-backdrop,.rb-pop,.rb-toast,.pager,.static-nav,.site-foot{display:none!important}.prose,.page{padding:0;max-width:none}}
`;

  function applySettings() {
    root.dataset.theme = S.theme;
    root.dataset.font = S.font;
    root.style.setProperty('--fs', SIZES[S.size] + 'px');
    root.style.setProperty('--measure', WIDTHS[S.width]);
    root.style.setProperty('--align', S.justify ? 'justify' : 'left');
    set('settings', S);
  }
  applySettings();

  var styleEl = doc.createElement('style');
  styleEl.textContent = CSS;
  doc.head.appendChild(styleEl);

  /* ---------- утилиты ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function h(html) {
    var t = doc.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  var ICON = {
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    mark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/></svg>',
    markOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };

  /* ---------- верхняя панель ---------- */
  var bar = null, timeEl = null, markBtn = null;
  (function buildTop() {
    var html = '<button type="button" class="rb-btn" data-act="toc" aria-label="Оглавление" title="Оглавление (T)">' + ICON.menu + '</button>';
    if (isStory) {
      html += '<a class="rb-title" href="' + base + 'index.html"><b>' + esc(story.title) + '</b><span>Рассказ ' + story.n + ' · часть ' + (pi + 1) + ' из ' + story.parts.length + '</span></a>';
      html += '<span class="rb-time" title="Осталось читать"></span>';
      html += '<button type="button" class="rb-btn" data-act="mark" aria-label="Закладка" title="Закладка (B)">' + ICON.mark + '</button>';
    } else {
      html += '<a class="rb-title" href="' + base + 'index.html"><b>' + esc(BOOK.title || '') + '</b><span>' + esc(LABELS[file] || BOOK.author || '') + '</span></a>';
    }
    html += '<button type="button" class="rb-btn rb-aa" data-act="aa" aria-label="Настройки чтения" title="Настройки чтения">Аа</button>';
    html += '<div class="rb-bar"><i></i></div>';
    var top = h('<header class="rb-top"></header>');
    top.innerHTML = html;
    doc.body.insertBefore(top, doc.body.firstChild);
    doc.body.insertBefore(h('<a class="rb-skip" href="#text">Перейти к тексту</a>'), top);
    bar = $('.rb-bar i', top); timeEl = $('.rb-time', top); markBtn = $('[data-act=mark]', top);
  })();

  /* ---------- оглавление ---------- */
  var backdrop = h('<div class="rb-backdrop"></div>');
  var drawer = h('<aside class="rb-drawer" aria-label="Оглавление" aria-hidden="true"><header><h2>Оглавление</h2><button type="button" class="rb-btn" data-act="close" aria-label="Закрыть">' + ICON.close + '</button></header><div class="rb-toc"></div><footer></footer></aside>');
  doc.body.appendChild(backdrop);
  doc.body.appendChild(drawer);
  var tocEl = $('.rb-toc', drawer);
  $('.rb-drawer footer', drawer).innerHTML =
    '<a href="' + base + 'index.html">Все рассказы</a><a href="' + base + 'author.html">Об авторе</a>' +
    '<a href="' + base + 'characters.html">Герои и места</a><a href="' + base + 'about.html">О книге</a>' +
    '<a href="' + base + 'bookmarks.html">Закладки</a>';

  function renderToc() {
    var read = get('read', {});
    tocEl.innerHTML = (BOOK.stories || []).map(function (s) {
      var done = s.parts.filter(function (p) { return read[p.file]; }).length;
      var open = (story && story.id === s.id) ? ' open' : '';
      var items = s.parts.map(function (p, j) {
        var cur = isStory && s.id === story.id && j === pi;
        return '<li><a href="' + base + 'stories/' + p.file + '"' + (cur ? ' class="cur" aria-current="page"' : '') + '>' +
          '<span class="ck">' + (read[p.file] ? ICON.check : '') + '</span><span>Часть ' + (j + 1) + '. ' + esc(p.title) + '</span></a></li>';
      }).join('');
      return '<details' + open + '><summary><span class="n">' + s.n + '</span><span class="t">' + esc(s.title) +
        '</span><span class="done">' + done + '/' + s.parts.length + '</span></summary><ol>' + items + '</ol></details>';
    }).join('');
  }
  function openToc() { renderToc(); doc.body.classList.add('rb-open'); drawer.setAttribute('aria-hidden', 'false'); closePop(); }
  function closeToc() { doc.body.classList.remove('rb-open'); drawer.setAttribute('aria-hidden', 'true'); }

  /* ---------- настройки ---------- */
  var pop = h(
    '<div class="rb-pop" role="dialog" aria-label="Настройки чтения">' +
    '<div class="rb-row"><span class="rb-lab">Тема</span><span class="rb-seg" data-group="theme">' +
    '<button type="button" class="rb-sw" data-v="paper" title="Бумага" aria-label="Бумага" style="background:#f5f0e6"></button>' +
    '<button type="button" class="rb-sw" data-v="sepia" title="Сепия" aria-label="Сепия" style="background:#e9dab8"></button>' +
    '<button type="button" class="rb-sw" data-v="night" title="Ночь" aria-label="Ночь" style="background:#14161a"></button></span></div>' +
    '<div class="rb-row"><span class="rb-lab">Шрифт</span><span class="rb-seg" data-group="font">' +
    '<button type="button" data-v="serif">Антиква</button><button type="button" data-v="sans">Гротеск</button></span></div>' +
    '<div class="rb-row"><span class="rb-lab">Размер</span><span class="rb-seg">' +
    '<button type="button" data-act="smaller" aria-label="Уменьшить шрифт">A−</button><span class="rb-val"></span>' +
    '<button type="button" data-act="bigger" aria-label="Увеличить шрифт">A+</button></span></div>' +
    '<div class="rb-row"><span class="rb-lab">Строка</span><span class="rb-seg" data-group="width">' +
    '<button type="button" data-v="0">Узкая</button><button type="button" data-v="1">Обычная</button><button type="button" data-v="2">Широкая</button></span></div>' +
    '<div class="rb-row"><span class="rb-lab">Выключка</span><span class="rb-seg" data-group="justify">' +
    '<button type="button" data-v="1">По ширине</button><button type="button" data-v="0">По краю</button></span></div>' +
    '<div class="rb-row"><button type="button" class="rb-link" data-act="reset">Сбросить настройки</button></div>' +
    '</div>'
  );
  doc.body.appendChild(pop);

  function syncPop() {
    $$('[data-group]', pop).forEach(function (g) {
      var key = g.dataset.group;
      var cur = key === 'justify' ? (S.justify ? '1' : '0') : String(S[key]);
      $$('button', g).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === cur ? 'true' : 'false'); });
    });
    $('.rb-val', pop).textContent = Math.round(SIZES[S.size] / SIZES[2] * 100) + '%';
  }
  function closePop() { pop.classList.remove('open'); }
  function togglePop() { pop.classList.toggle('open'); syncPop(); }

  pop.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var g = b.closest('[data-group]');
    if (g) {
      var key = g.dataset.group, v = b.dataset.v;
      if (key === 'justify') S.justify = v === '1';
      else if (key === 'width') S.width = +v;
      else S[key] = v;
    } else if (b.dataset.act === 'bigger') S.size = Math.min(SIZES.length - 1, S.size + 1);
    else if (b.dataset.act === 'smaller') S.size = Math.max(0, S.size - 1);
    else if (b.dataset.act === 'reset') { S = Object.assign({}, DEF, { theme: S.theme }); }
    applySettings(); syncPop();
  });

  /* ---------- сообщения ---------- */
  var toastEl = h('<div class="rb-toast" role="status" aria-live="polite"></div>');
  doc.body.appendChild(toastEl);
  var toastTimer = null;
  function closeToast() { toastEl.classList.remove('show'); }
  function toast(msg, action, fn) {
    toastEl.innerHTML = '<span></span>';
    toastEl.firstChild.textContent = msg;
    if (action) {
      var b = h('<button type="button"></button>');
      b.textContent = action;
      b.addEventListener('click', fn);
      toastEl.appendChild(b);
      var x = h('<button type="button" aria-label="Закрыть">×</button>');
      x.addEventListener('click', closeToast);
      toastEl.appendChild(x);
    }
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(closeToast, action ? 14000 : 2600);
  }

  /* ---------- события панели ---------- */
  $('.rb-top').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    if (act === 'toc') { doc.body.classList.contains('rb-open') ? closeToc() : openToc(); }
    else if (act === 'aa') togglePop();
    else if (act === 'mark') toggleMark();
  });
  drawer.addEventListener('click', function (e) {
    if (e.target.closest('[data-act=close]') || e.target.closest('a')) closeToc();
  });
  backdrop.addEventListener('click', closeToc);
  doc.addEventListener('click', function (e) {
    if (pop.classList.contains('open') && !e.target.closest('.rb-pop') && !e.target.closest('[data-act=aa]')) closePop();
  });

  /* ---------- текст, прогресс, закладки ---------- */
  var article = doc.getElementById('text');
  var mins = 0;

  function metrics() {
    var top = article.offsetTop, end = top + article.offsetHeight - window.innerHeight * 0.7;
    return { top: top, span: Math.max(1, end - top) };
  }
  function pct() {
    if (!article) return 0;
    var m = metrics();
    return Math.min(1, Math.max(0, (window.scrollY - m.top) / m.span));
  }
  function yOf(p) { var m = metrics(); return Math.max(0, m.top + p * m.span); }
  function markRead() {
    var r = get('read', {});
    if (!r[file]) { r[file] = Date.now(); set('read', r); }
  }
  function savePos(p) {
    var pos = get('pos', {});
    pos[file] = { p: Math.round(p * 1000) / 1000, t: Date.now() };
    set('pos', pos);
    set('last', { file: file, p: pos[file].p, t: pos[file].t });
  }
  function marks() { return get('marks', []); }
  function syncMark() {
    if (!markBtn) return;
    var on = marks().some(function (m) { return m.file === file; });
    markBtn.innerHTML = on ? ICON.markOn : ICON.mark;
    markBtn.classList.toggle('on', on);
    markBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function excerpt() {
    var ps = $$('p', article), y = window.scrollY + 90, out = '';
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].getBoundingClientRect().bottom + window.scrollY >= y) { out = ps[i].textContent.trim(); break; }
    }
    out = out.replace(/\s+/g, ' ');
    return out.length > 150 ? out.slice(0, 150).replace(/\s+\S*$/, '') + '…' : out;
  }
  function toggleMark() {
    if (!isStory) return;
    var list = marks();
    var i = list.findIndex(function (m) { return m.file === file; });
    if (i > -1) { list.splice(i, 1); toast('Закладка снята'); }
    else {
      list.unshift({
        file: file, p: Math.round(pct() * 1000) / 1000, t: Date.now(), n: story.n, story: story.title,
        part: pi + 1, partTitle: part.title, excerpt: excerpt()
      });
      toast('Закладка добавлена');
    }
    set('marks', list);
    syncMark();
  }

  var ticking = false, saveTimer = null;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var p = pct();
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
      if (timeEl) timeEl.textContent = p >= 0.995 ? 'прочитано' : 'ещё ' + Math.max(1, Math.ceil(mins * (1 - p))) + ' мин';
      if (p >= 0.995) markRead();
      if (p > 0.01) {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () { savePos(p); }, 350);
      }
    });
  }

  function neighbors() {
    var prev, next, nx;
    if (pi > 0) prev = { href: story.parts[pi - 1].file, dir: '← Назад', title: 'Часть ' + pi + '. ' + story.parts[pi - 1].title };
    else prev = { href: base + 'index.html', dir: '← К оглавлению', title: 'Все рассказы' };
    if (pi < story.parts.length - 1) next = { href: story.parts[pi + 1].file, dir: 'Дальше →', title: 'Часть ' + (pi + 2) + '. ' + story.parts[pi + 1].title };
    else {
      nx = BOOK.stories[BOOK.stories.indexOf(story) + 1];
      next = nx ? { href: nx.parts[0].file, dir: 'Следующий рассказ →', title: nx.title }
                : { href: base + 'about.html', dir: 'Дальше →', title: 'О книге' };
    }
    return { prev: prev, next: next };
  }

  var nb = null;
  if (isStory && article) {
    var first = $('header + p', article) || $('p', article);
    if (first && /^[А-ЯЁA-Z]/.test(first.textContent.trim())) first.classList.add('lead');
    mins = Math.max(1, Math.round(((article.textContent.match(/\S+/g) || []).length) / 190));
    nb = neighbors();
    var pg = h('<nav class="pager" aria-label="Навигация по книге"></nav>');
    pg.innerHTML =
      '<a class="prev" href="' + nb.prev.href + '"><span class="dir">' + nb.prev.dir + '</span><span class="ttl">' + esc(nb.prev.title) + '</span></a>' +
      '<a class="next" href="' + nb.next.href + '"><span class="dir">' + nb.next.dir + '</span><span class="ttl">' + esc(nb.next.title) + '</span></a>';
    article.insertAdjacentElement('afterend', pg);
    syncMark();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    onScroll();
  }

  /* ---------- клавиатура ---------- */
  doc.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    var open = doc.body.classList.contains('rb-open') || pop.classList.contains('open');
    if (e.key === 'Escape') { closeToc(); closePop(); return; }
    if (open) return;
    if (e.code === 'KeyT') { openToc(); }
    else if (e.code === 'KeyB' && isStory) { toggleMark(); }
    else if (e.code === 'ArrowRight' && nb) { location.href = nb.next.href; }
    else if (e.code === 'ArrowLeft' && nb) { location.href = nb.prev.href; }
  });

  /* ---------- возврат к месту остановки ---------- */
  (function restore() {
    if (!isStory) return;
    var m = /^#p([\d.]+)$/.exec(location.hash);
    if (m) {
      var hp = Math.min(1, Math.max(0, parseFloat(m[1]) / 100));
      requestAnimationFrame(function () { window.scrollTo(0, yOf(hp)); onScroll(); });
      return;
    }
    var saved = get('pos', {})[file];
    if (saved && saved.p > 0.03 && saved.p < 0.97) {
      window.scrollTo(0, 0);
      setTimeout(function () {
        toast('Остановились на ' + Math.round(saved.p * 100) + '%', 'Продолжить', function () {
          closeToast();
          window.scrollTo({ top: yOf(saved.p), behavior: 'smooth' });
        });
      }, 500);
    }
  })();

  /* ---------- каталог ---------- */
  function findPart(f) {
    var out = null;
    (BOOK.stories || []).forEach(function (s) {
      s.parts.forEach(function (p, i) { if (p.file === f) out = { s: s, p: p, i: i }; });
    });
    return out;
  }
  (function enhanceIndex() {
    var cards = $$('[data-story]');
    if (!cards.length) return;
    var read = get('read', {});
    cards.forEach(function (card) {
      var s = (BOOK.stories || []).find(function (x) { return x.id === card.dataset.story; });
      if (!s) return;
      var ul = $('.parts', card);
      if (ul && !ul.children.length) {
        ul.innerHTML = s.parts.map(function (p, i) {
          return '<li><a href="stories/' + p.file + '"><span class="pn">Часть ' + (i + 1) + '</span><span class="pt">' +
            esc(p.title) + '</span><span class="st"></span></a></li>';
        }).join('');
      }
      var done = s.parts.filter(function (p) { return read[p.file]; }).length;
      var all = done === s.parts.length;
      var barEl = $('.track i', card), lab = $('.prog b', card), btn = $('.btn', card);
      if (barEl) barEl.style.width = (done / s.parts.length * 100) + '%';
      if (lab) lab.textContent = all ? 'Прочитано' : 'Прочитано ' + done + ' из ' + s.parts.length;
      card.classList.toggle('is-read', all);
      if (btn && done > 0) {
        var firstUnread = s.parts.find(function (p) { return !read[p.file]; }) || s.parts[0];
        btn.href = 'stories/' + firstUnread.file;
        btn.textContent = all ? 'Перечитать' : 'Продолжить';
      }
      s.parts.forEach(function (p) {
        var st = $('.st', card.querySelector('a[href="stories/' + p.file + '"]') || card);
        if (st && read[p.file]) { st.textContent = 'прочитано'; st.classList.add('ok'); }
      });
    });
    var cont = doc.getElementById('continue');
    var last = get('last', null);
    if (cont && last && last.file) {
      var f = findPart(last.file), target = null, label = '', sub = '';
      if (f) {
        if (read[last.file]) {
          var si = BOOK.stories.indexOf(f.s), pj = f.i + 1;
          while (si > -1 && si < BOOK.stories.length && !target) {
            var st = BOOK.stories[si];
            while (pj < st.parts.length && read[st.parts[pj].file]) pj++;
            if (pj < st.parts.length) target = { s: st, p: st.parts[pj], i: pj };
            else { si++; pj = 0; }
          }
          if (target) { label = target.s.title + '. Часть ' + (target.i + 1) + ' из ' + target.s.parts.length; sub = 'Следующая непрочитанная часть'; }
        } else {
          target = f;
          label = f.s.title + '. Часть ' + (f.i + 1) + ' из ' + f.s.parts.length;
          sub = last.p > 0.02 ? 'Остановка на ' + Math.round(last.p * 100) + '%' : 'Начало части';
        }
        if (target) {
          cont.hidden = false;
          $('.ct', cont).textContent = label;
          $('.cs', cont).textContent = sub;
          $('a', cont).href = 'stories/' + target.p.file + (!read[target.p.file] && target.p.file === last.file && last.p > 0.02 ? '#p' + Math.round(last.p * 1000) / 10 : '');
        }
      }
    }
  })();

  /* ---------- страница закладок ---------- */
  (function renderMarks() {
    var box = doc.getElementById('marks');
    if (!box) return;
    var read = get('read', {}), total = 0, done = 0;
    (BOOK.stories || []).forEach(function (s) {
      s.parts.forEach(function (p) { total++; if (read[p.file]) done++; });
    });
    var st = doc.getElementById('stats');
    if (st) {
      st.innerHTML = '<div class="prog big"><b>Прочитано ' + done + ' из ' + total + ' частей</b>' +
        '<span class="track"><i style="width:' + (total ? done / total * 100 : 0) + '%"></i></span></div>';
    }
    function draw() {
      var list = marks();
      if (!list.length) {
        box.innerHTML = '<p class="empty">Закладок пока нет. Откройте любую страницу чтения и нажмите значок закладки в верхней панели — она сохранится в этом браузере.</p>';
        return;
      }
      box.innerHTML = list.map(function (m, i) {
        var d = new Date(m.t);
        var date = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
        return '<article class="mark"><div class="mk-head"><span class="mk-n">Рассказ ' + m.n + '</span><h3>' + esc(m.story) +
          '</h3><span class="mk-p">часть ' + m.part + ' · ' + esc(m.partTitle) + ' · ' + date + '</span></div>' +
          (m.excerpt ? '<p class="mk-x">«' + esc(m.excerpt) + '»</p>' : '') +
          '<div class="mk-foot"><a class="btn ghost" href="stories/' + m.file + '#p' + Math.round(m.p * 1000) / 10 + '">Перейти к месту</a>' +
          '<button type="button" class="rb-link" data-del="' + i + '">Удалить</button></div></article>';
      }).join('');
    }
    draw();
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]');
      if (!b) return;
      var list = marks();
      list.splice(+b.dataset.del, 1);
      set('marks', list);
      draw();
    });
    var reset = doc.getElementById('reset-progress');
    if (reset) {
      reset.addEventListener('click', function () {
        if (!window.confirm('Сбросить отметки о прочитанном и позиции чтения? Закладки сохранятся.')) return;
        try { localStorage.removeItem(KEY + 'read'); localStorage.removeItem(KEY + 'pos'); localStorage.removeItem(KEY + 'last'); } catch (e) {}
        window.location.reload();
      });
    }
  })();
})();
