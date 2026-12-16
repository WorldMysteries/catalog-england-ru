/* «Соперники» — автономный поиск по тексту комедии */
(function () {
  'use strict';

  var data = window.RIVALS_INDEX || [];
  var input = document.getElementById('sq');
  var speakerSel = document.getElementById('s-speaker');
  var actSel = document.getElementById('s-act');
  var includeStage = document.getElementById('s-stage');
  var statusEl = document.getElementById('s-status');
  var resultsEl = document.getElementById('s-results');
  var moreWrap = document.getElementById('s-more-wrap');
  var moreBtn = document.getElementById('s-more');
  var clearBtn = document.getElementById('s-clear');

  if (!input || !resultsEl) return;

  var LIMIT_STEP = 40;
  var currentMatches = [];
  var shown = 0;
  var currentQuery = '';

  function norm(s) {
    return String(s || '').toLowerCase().replace(/ё/g, 'е');
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function plural(n, one, few, many) {
    var m10 = n % 10;
    var m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  /* Pre-normalize once for instant search */
  var indexed = data.map(function (row) {
    return {
      raw: row, // [href, label, group, speaker, kind, text]
      nt: norm(row[5])
    };
  });

  function highlightSnippet(text, ntext, nq) {
    if (!nq) {
      var short = text.length > 260 ? text.slice(0, 257).replace(/\s+\S*$/, '') + '…' : text;
      return esc(short);
    }
    var pos = ntext.indexOf(nq);
    var start = 0;
    var end = text.length;
    if (text.length > 320 && pos >= 0) {
      start = Math.max(0, pos - 110);
      end = Math.min(text.length, pos + nq.length + 170);
      if (start > 0) {
        var sp = text.indexOf(' ', start);
        if (sp > 0 && sp < pos) start = sp + 1;
      }
      if (end < text.length) {
        var sp2 = text.lastIndexOf(' ', end);
        if (sp2 > pos + nq.length) end = sp2;
      }
    }
    var slice = text.slice(start, end);
    var nslice = ntext.slice(start, end);
    var out = '';
    var cur = 0;
    while (true) {
      var idx = nslice.indexOf(nq, cur);
      if (idx < 0) {
        out += esc(slice.slice(cur));
        break;
      }
      out += esc(slice.slice(cur, idx)) + '<mark>' + esc(slice.slice(idx, idx + nq.length)) + '</mark>';
      cur = idx + nq.length;
    }
    return (start > 0 ? '…' : '') + out + (end < text.length ? '…' : '');
  }

  function renderSlice(reset) {
    if (reset) {
      resultsEl.innerHTML = '';
      shown = 0;
    }
    var next = Math.min(currentMatches.length, shown + LIMIT_STEP);
    var frag = '';
    for (var i = shown; i < next; i++) {
      var item = currentMatches[i];
      var r = item.raw;
      var who = r[3] ? r[3] : (r[4] === 'stage' ? 'Ремарка' : 'Автор');
      frag += '<li><a href="' + esc(r[0]) + '">' +
        '<div class="sr-meta">' +
          '<span class="sr-speaker">' + esc(who) + '</span>' +
          '<span>' + esc(r[1]) + '</span>' +
        '</div>' +
        '<p class="sr-text">' + highlightSnippet(r[5], item.nt, currentQuery) + '</p>' +
      '</a></li>';
    }
    resultsEl.insertAdjacentHTML('beforeend', frag);
    shown = next;
    if (moreWrap) {
      moreWrap.hidden = shown >= currentMatches.length;
      if (moreBtn && !moreWrap.hidden) {
        moreBtn.textContent = 'Показать ещё (' + (currentMatches.length - shown) + ')';
      }
    }
  }

  function runSearch() {
    var q = input.value.trim();
    var nq = norm(q);
    var sp = speakerSel ? speakerSel.value : '';
    var act = actSel ? actSel.value : '';
    var withStage = includeStage ? includeStage.checked : true;

    if (clearBtn) clearBtn.hidden = !q && !sp && !act;

    if (!nq && !sp && !act) {
      currentMatches = [];
      currentQuery = '';
      resultsEl.innerHTML = '';
      if (moreWrap) moreWrap.hidden = true;
      statusEl.textContent = 'Введите слово или фразу либо выберите действующее лицо. В указателе — ' +
        indexed.length + ' ' + plural(indexed.length, 'фрагмент', 'фрагмента', 'фрагментов') + ' из всех 17 разделов издания.';
      return;
    }

    if (nq && nq.length < 2 && !sp) {
      statusEl.textContent = 'Введите не менее двух букв для поиска.';
      resultsEl.innerHTML = '';
      if (moreWrap) moreWrap.hidden = true;
      return;
    }

    currentQuery = nq;
    currentMatches = indexed.filter(function (item) {
      var r = item.raw;
      if (!withStage && r[4] === 'stage') return false;
      if (act && r[2] !== act) return false;
      if (sp && r[3] !== sp) return false;
      if (nq && item.nt.indexOf(nq) < 0) return false;
      return true;
    });

    if (!currentMatches.length) {
      resultsEl.innerHTML = '';
      if (moreWrap) moreWrap.hidden = true;
      statusEl.textContent = 'Ничего не найдено. Попробуйте сократить слово до основы или снять фильтр.';
      return;
    }

    statusEl.textContent = 'Найдено: ' + currentMatches.length + ' ' +
      plural(currentMatches.length, 'совпадение', 'совпадения', 'совпадений') +
      (q ? ' по запросу «' + q + '»' : '') + '.';
    renderSlice(true);
  }

  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(runSearch, 110);
  });
  if (speakerSel) speakerSel.addEventListener('change', runSearch);
  if (actSel) actSel.addEventListener('change', runSearch);
  if (includeStage) includeStage.addEventListener('change', runSearch);
  if (moreBtn) moreBtn.addEventListener('click', function () { renderSlice(false); });
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      input.value = '';
      if (speakerSel) speakerSel.value = '';
      if (actSel) actSel.value = '';
      runSearch();
      input.focus();
    });
  }

  document.querySelectorAll('[data-example-q]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      input.value = btn.getAttribute('data-example-q') || '';
      runSearch();
      input.focus();
    });
  });

  /* Support ?q=... and ?speaker=... */
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('q')) input.value = params.get('q');
    if (params.get('speaker') && speakerSel) speakerSel.value = params.get('speaker');
  } catch (e) {}

  runSearch();
})();
