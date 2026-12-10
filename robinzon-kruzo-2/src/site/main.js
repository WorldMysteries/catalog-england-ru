// Точка входа однофайловой сборки (index.html в корне).
// Подключает оформление и логику чтения и добавляет запасной режим: если рядом с
// index.html нет остальных страниц, главы открываются из встроенных копий.
import './site.js';
import { PAGES_JSON } from './pages.generated.js';
import { IMAGES_JSON } from './images.generated.js';

(function () {
  'use strict';

  var RK = window.RK;
  var PAGES = JSON.parse(PAGES_JSON);
  var IMAGES = JSON.parse(IMAGES_JSON);
  var mode = 'embedded';
  var PROBE = 'glava-1.html';
  var MARK = 'name="page" content="' + PROBE + '"';

  function clean(href) { return String(href || '').split('#')[0].split('?')[0].replace(/^\.\//, ''); }
  function anchor(href) { var s = String(href || ''), i = s.indexOf('#'); return i < 0 ? '' : s.slice(i + 1); }

  function hydrate(scope) {
    var imgs = scope.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var key = img.getAttribute('data-src') || img.getAttribute('src');
      if (key && IMAGES[key]) { img.setAttribute('src', IMAGES[key]); img.removeAttribute('data-src'); }
    }
  }

  function show(path, hash) {
    var page = PAGES[path];
    if (!page) return false;
    var parsed = new DOMParser().parseFromString('<!doctype html><html><body>' + page.m + '</body></html>', 'text/html');
    var next = parsed.body.firstElementChild;
    var cur = document.getElementById('main');
    if (!next || !cur) return false;
    hydrate(next);
    next.id = 'main';
    cur.parentNode.replaceChild(next, cur);
    document.title = page.t;
    var b = document.body;
    b.className = page.c;
    b.setAttribute('data-slug', page.s);
    b.setAttribute('data-kind', page.k);
    b.setAttribute('data-nav', page.v);
    b.setAttribute('data-title', page.n);
    var desc = document.querySelector('meta[name="description"]');
    if (desc && page.d) desc.setAttribute('content', page.d);
    RK.init();
    if (hash === 'continue') RK.resume();
    else if (hash) { var el = document.getElementById(hash); if (el) el.scrollIntoView(); else window.scrollTo(0, 0); }
    else window.scrollTo(0, 0);
    return true;
  }

  function fromHash() {
    var h = location.hash;
    if (h.indexOf('#/') !== 0) return null;
    var rest = h.slice(2), i = rest.indexOf('#');
    return { path: i < 0 ? rest : rest.slice(0, i), anchor: i < 0 ? '' : rest.slice(i + 1) };
  }

  function go(href) {
    var path = clean(href);
    if (!path || !PAGES[path]) return false;
    var a = anchor(href);
    var h = '#/' + path + (a ? '#' + a : '');
    if (location.hash === h) { show(path, a); return true; }
    try { location.hash = h; } catch (e) { show(path, a); }
    return true;
  }

  RK.go = go;

  window.addEventListener('hashchange', function () {
    var r = fromHash();
    if (r && PAGES[r.path]) show(r.path, r.anchor);
  });

  document.addEventListener('click', function (e) {
    if (mode !== 'embedded' || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank') return;
    var href = a.getAttribute('href');
    if (!clean(href) || !PAGES[clean(href)]) return;
    e.preventDefault();
    go(href);
  });

  // Картинки главной страницы: сначала встроенная копия, затем — обычный файл, если он доступен.
  hydrate(document);

  try {
    fetch(PROBE, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (t.indexOf(MARK) < 0) return;
      mode = 'pages';
      var imgs = document.querySelectorAll('img[data-src]');
      for (var i = 0; i < imgs.length; i++) imgs[i].setAttribute('src', imgs[i].getAttribute('data-src'));
    }).catch(function () {});
  } catch (e) {}

  var start = fromHash();
  if (start && PAGES[start.path]) show(start.path, start.anchor);
})();
