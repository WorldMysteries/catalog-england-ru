/* Страница «Текст»: режимы показа, выбор перевода, подстрочник,
   скрытие строк для заучивания, озвучивание. */
(function () {
  'use strict';

  var wrap = document.getElementById('poem');
  if (!wrap || !window.OZ || !window.OZ_POEM) return;

  var OZ = window.OZ;
  var DATA = window.OZ_POEM;
  var st = OZ.state.settings;
  var lines = Array.prototype.slice.call(wrap.querySelectorAll('.ln'));
  var select = document.getElementById('poem-tr');
  var status = wrap.querySelector('[data-poem-status]');
  var revealAll = wrap.querySelector('[data-reveal-all]');
  var speakBtn = document.getElementById('poem-speak');
  var hidden = false;
  var speaking = false;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function translation() {
    return DATA.translations[st.tr] || DATA.translations.bryusov;
  }

  function ruFor(n) {
    var tr = translation();
    if (tr.map) {
      return (tr.map[n] || []).map(function (i) { return tr.lines[i - 1]; }).filter(Boolean);
    }
    return [tr.lines[n - 1]].filter(Boolean);
  }

  function setStatus(text) {
    if (status) status.textContent = text || '';
  }

  function updateHide() {
    if (!hidden) {
      setStatus('');
      if (revealAll) revealAll.hidden = true;
      return;
    }
    var open = lines.filter(function (li) { return li.classList.contains('is-revealed'); }).length;
    setStatus('Открыто ' + open + ' из ' + lines.length);
    if (revealAll) revealAll.hidden = open === lines.length;
  }

  function render() {
    var tr = translation();
    lines.forEach(function (li) {
      var n = +li.getAttribute('data-n');
      var ru = li.querySelector('.ln__ru');
      if (!ru) return;
      ru.innerHTML = ruFor(n).map(esc).join('<br>');
      ru.setAttribute('lang', 'ru');
    });

    wrap.setAttribute('data-mode', st.mode);
    wrap.setAttribute('data-pod', String(!!st.pod));
    wrap.setAttribute('data-nums', String(st.nums !== false));
    wrap.setAttribute('data-tr', st.tr);
    wrap.setAttribute('data-hide', String(hidden));

    Array.prototype.forEach.call(wrap.querySelectorAll('[data-mode-btn]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-mode-btn') === st.mode));
    });
    Array.prototype.forEach.call(wrap.querySelectorAll('[data-toggle]'), function (b) {
      var k = b.getAttribute('data-toggle');
      var on = k === 'hide' ? hidden : !!st[k];
      b.setAttribute('aria-pressed', String(on));
    });
    if (select) {
      select.value = st.tr;
      select.disabled = st.mode === 'original';
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-tr-name]'), function (el) {
      el.textContent = tr.name;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-copy="ru"]'), function (b) {
      b.setAttribute('data-copy-note', tr.name.replace(/,/, '.') + '. Озимандия');
    });

    updateHide();
    OZ.save();
  }

  wrap.addEventListener('click', function (e) {
    var t = e.target;
    if (!(t instanceof Element)) return;

    var b = t.closest('[data-mode-btn]');
    if (b) {
      st.mode = b.getAttribute('data-mode-btn');
      render();
      return;
    }

    var tg = t.closest('[data-toggle]');
    if (tg) {
      var k = tg.getAttribute('data-toggle');
      if (k === 'hide') {
        hidden = !hidden;
        lines.forEach(function (li) { li.classList.remove('is-revealed'); });
      } else {
        st[k] = !st[k];
      }
      render();
      return;
    }

    if (t.closest('[data-reveal-all]')) {
      lines.forEach(function (li) { li.classList.add('is-revealed'); });
      updateHide();
      return;
    }

    if (hidden) {
      var en = t.closest('.ln__en');
      if (en) {
        e.preventDefault();
        e.stopPropagation();
        en.parentNode.classList.toggle('is-revealed');
        updateHide();
      }
    }
  });

  if (select) {
    select.addEventListener('change', function () {
      st.tr = select.value;
      render();
    });
  }

  document.addEventListener('oz:settings', function (e) {
    if (e.detail && e.detail.key === 'reset') render();
  });

  /* ---------- Озвучивание (синтез речи браузера) ---------- */
  var synth = window.speechSynthesis;

  function plain(li) {
    var c = li.querySelector('.ln__en').cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('sup'), function (s) { s.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  function pickVoice() {
    if (!synth) return null;
    var vs = synth.getVoices() || [];
    var gb = vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); });
    var named = gb.filter(function (v) { return /Daniel|Serena|Martha|Arthur|Google UK English|Libby|Sonia/i.test(v.name); });
    return named[0] || gb[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  }

  function setSpeakLabel(on) {
    if (!speakBtn) return;
    speakBtn.setAttribute('aria-pressed', String(on));
    var label = speakBtn.querySelector('[data-speak-label]');
    if (label) label.textContent = on ? 'Остановить' : 'Слушать';
  }

  function stop() {
    speaking = false;
    if (synth) synth.cancel();
    lines.forEach(function (li) { li.classList.remove('is-speaking'); });
    setSpeakLabel(false);
    if (!hidden) setStatus('');
  }

  function speakNext(queue, i) {
    if (!speaking || i >= queue.length) { stop(); return; }
    var u = new SpeechSynthesisUtterance(queue[i]);
    u.lang = 'en-GB';
    u.rate = 0.86;
    var v = pickVoice();
    if (v) u.voice = v;
    u.onstart = function () { lines[i].classList.add('is-speaking'); };
    u.onend = function () {
      lines[i].classList.remove('is-speaking');
      speakNext(queue, i + 1);
    };
    u.onerror = stop;
    synth.speak(u);
  }

  function start() {
    if (st.mode === 'translation') { st.mode = 'parallel'; render(); }
    synth.cancel();
    speaking = true;
    setSpeakLabel(true);
    setStatus('Читает синтезатор речи браузера…');
    speakNext(lines.map(plain), 0);
  }

  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    if (speakBtn) speakBtn.hidden = true;
  } else if (speakBtn) {
    speakBtn.addEventListener('click', function () {
      if (speaking) stop(); else start();
    });
    if (synth.onvoiceschanged !== undefined) synth.onvoiceschanged = pickVoice;
    window.addEventListener('pagehide', function () { synth.cancel(); });
  }

  render();
})();
