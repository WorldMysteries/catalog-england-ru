/* ============================================================
   «Ода соловью» — общий скрипт издания
   ============================================================ */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- хранилище ---------- */
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem("keats:" + k); return v === null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem("keats:" + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- тема ---------- */
  function initTheme() {
    var root = document.documentElement;
    var btns = document.querySelectorAll("[data-theme-toggle]");
    function paint() {
      var t = root.getAttribute("data-theme");
      btns.forEach(function (b) {
        var i = b.querySelector("i");
        if (i) i.className = "fa-" + (t === "night" ? "moon" : "sun");
        b.setAttribute("aria-label", t === "night" ? "Ночная тема — включить пергамент" : "Пергаментная тема — включить ночь");
        b.title = b.getAttribute("aria-label");
      });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "night" ? "paper" : "night";
        root.setAttribute("data-theme", next);
        store.set("theme", next);
        paint();
        document.dispatchEvent(new CustomEvent("themechange", { detail: next }));
      });
    });
    paint();
  }

  /* ---------- шапка ---------- */
  function initHead() {
    var head = document.querySelector(".site-head");
    var burger = document.querySelector("[data-nav-toggle]");
    if (burger) {
      burger.addEventListener("click", function () {
        var open = document.body.classList.toggle("nav-open");
        burger.classList.toggle("is-on", open);
        burger.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    var prog = document.querySelector(".progress i");
    var raf = false;
    function onScroll() {
      if (raf) return;
      raf = true;
      requestAnimationFrame(function () {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        var p = max > 0 ? h.scrollTop / max : 0;
        if (prog) prog.style.width = (p * 100).toFixed(2) + "%";
        if (head) head.classList.toggle("is-scrolled", h.scrollTop > 40);
        document.dispatchEvent(new CustomEvent("pagescroll", { detail: p }));
        raf = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- появление блоков ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".rv");
    if (!els.length) return;
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- взвесь / светлянки ---------- */
  function initMotes() {
    var cv = document.querySelector(".motes");
    if (!cv || reduce) { if (cv) cv.style.display = "none"; return; }
    var ctx = cv.getContext("2d");
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var motes = [];
    function size() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function seed() {
      var n = Math.round(Math.min(78, Math.max(26, w / 18)));
      motes = [];
      for (var i = 0; i < n; i++) {
        motes.push({
          x: Math.random() * w, y: Math.random() * h,
          r: 0.5 + Math.random() * 1.9,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -0.05 - Math.random() * 0.18,
          ph: Math.random() * Math.PI * 2,
          sp: 0.006 + Math.random() * 0.016,
          warm: Math.random() > 0.42
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var paper = document.documentElement.getAttribute("data-theme") === "paper";
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.x += m.vx + Math.sin(m.ph) * 0.16;
        m.y += m.vy;
        m.ph += m.sp * 4;
        if (m.y < -20) { m.y = h + 12; m.x = Math.random() * w; }
        if (m.x < -20) m.x = w + 10;
        if (m.x > w + 20) m.x = -10;
        var glow = 0.32 + Math.sin(m.ph * 2.1) * 0.28;
        var a = Math.max(0, glow) * (paper ? 0.5 : 0.95);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, 6.2832);
        ctx.fillStyle = m.warm
          ? "rgba(226,183,102," + a.toFixed(3) + ")"
          : (paper ? "rgba(90,120,105," + (a * 0.6).toFixed(3) + ")" : "rgba(196,222,212," + (a * 0.7).toFixed(3) + ")");
        ctx.fill();
        if (m.warm && m.r > 1.4) {
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r * 5, 0, 6.2832);
          ctx.fillStyle = "rgba(226,183,102," + (a * 0.05).toFixed(3) + ")";
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(draw);
    }
    var rafId = null;
    size(); seed(); draw();
    var t;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(function () { size(); seed(); }, 220);
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { cancelAnimationFrame(rafId); }
      else { rafId = requestAnimationFrame(draw); }
    });
  }

  /* ---------- соловей: синтез песни (Web Audio) ---------- */
  var bird = (function () {
    var ac = null, master = null, playing = false, stopTimer = null;

    function ctx() {
      if (!ac) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
        master = ac.createGain();
        master.gain.value = 0.16;
        var delay = ac.createDelay(1.2);
        delay.delayTime.value = 0.19;
        var fb = ac.createGain(); fb.gain.value = 0.32;
        var wet = ac.createGain(); wet.gain.value = 0.3;
        var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
        master.connect(ac.destination);
        master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet);
        wet.connect(lp); lp.connect(ac.destination);
      }
      if (ac.state === "suspended") ac.resume();
      return ac;
    }

    /* один свист: частота, длительность, глиссандо */
    function whistle(t, f, dur, f2, gain, type) {
      var o = ac.createOscillator();
      o.type = type || "sine";
      var o2 = ac.createOscillator();
      o2.type = "triangle";
      o2.frequency.setValueAtTime(f * 2.01, t);
      if (f2) {
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(Math.max(180, f2), t + dur * 0.92);
        o2.frequency.setValueAtTime(f * 2.01, t);
        o2.frequency.exponentialRampToValueAtTime(Math.max(300, f2 * 2.01), t + dur * 0.92);
      } else {
        o.frequency.setValueAtTime(f, t);
        o2.frequency.setValueAtTime(f * 2.01, t);
      }
      var g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain || 0.6, t + Math.min(0.028, dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      var g2 = ac.createGain(); g2.gain.value = 0.14;
      var filt = ac.createBiquadFilter();
      filt.type = "bandpass"; filt.frequency.value = f * 1.05; filt.Q.value = 1.4;
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(filt); filt.connect(master);
      o.start(t); o2.start(t); o.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
    }

    /* трель: быстрая модуляция частоты */
    function trill(t, f, dur, rate, depth, gain) {
      var o = ac.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(f, t);
      var lfo = ac.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(rate, t);
      var lg = ac.createGain();
      lg.gain.setValueAtTime(depth, t);
      lg.gain.linearRampToValueAtTime(depth * 0.35, t + dur);
      lfo.connect(lg); lg.connect(o.frequency);
      var g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain || 0.42, t + 0.02);
      g.gain.setValueAtTime(gain || 0.42, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      var filt = ac.createBiquadFilter();
      filt.type = "bandpass"; filt.frequency.value = f; filt.Q.value = 2.2;
      o.connect(filt); filt.connect(g); g.connect(master);
      o.start(t); lfo.start(t); o.stop(t + dur + 0.02); lfo.stop(t + dur + 0.02);
    }

    function phrase(t0) {
      /* характерная для Luscinia megarhynchos нисходящая тирада */
      var base = 1500 + Math.random() * 620;
      var t = t0;
      trill(t, base, 0.16, 42, 120, 0.35); t += 0.19;
      whistle(t, base * 1.18, 0.1, base * 1.55, 0.5); t += 0.12;
      whistle(t, base * 1.6, 0.09, base * 1.1, 0.48); t += 0.12;
      whistle(t, base * 0.92, 0.26, base * 0.62, 0.55); t += 0.3;
      trill(t, base * 1.3, 0.22, 58, 190, 0.3); t += 0.24;
      whistle(t, base * 1.9, 0.12, base * 2.3, 0.42); t += 0.14;
      whistle(t, base * 1.45, 0.34, base * 0.7, 0.5, "sine"); t += 0.36;
      trill(t, base * 0.8, 0.3, 30, 90, 0.26); t += 0.34;
      whistle(t, base * 1.05, 0.45, base * 0.55, 0.4); t += 0.5;
      return t - t0;
    }

    function song() {
      var c = ctx();
      if (!c) return false;
      stop(true);
      playing = true;
      var t = c.currentTime + 0.06;
      var total = 0;
      for (var i = 0; i < 4; i++) {
        total += phrase(t + total) + (0.12 + Math.random() * 0.3);
      }
      stopTimer = setTimeout(function () {
        playing = false;
        document.querySelectorAll("[data-bird]").forEach(function (b) { b.classList.remove("is-on"); });
        var bn = document.querySelector(".bird-now");
        if (bn) bn.classList.remove("on");
      }, total * 1000 + 400);
      document.querySelectorAll(".bird-now").forEach(function (n) { n.classList.add("on"); });
      return true;
    }
    function stop(silent) {
      if (stopTimer) { clearTimeout(stopTimer); stopTimer = null; }
      playing = false;
      if (!silent) {
        document.querySelectorAll("[data-bird]").forEach(function (b) { b.classList.remove("is-on"); });
        var bn = document.querySelector(".bird-now");
        if (bn) bn.classList.remove("on");
      }
      if (ac) { try { master.gain.setTargetAtTime(0, ac.currentTime, 0.05); } catch (e) {} }
    }
    function toggle() {
      if (playing) { stop(); return false; }
      if (ac) { try { master.gain.setTargetAtTime(0.16, ac.currentTime, 0.05); } catch (e) {} }
      return song();
    }
    return { toggle: toggle, song: song, stop: stop, isPlaying: function () { return playing; } };
  })();

  function initBird() {
    document.querySelectorAll("[data-bird]").forEach(function (b) {
      b.addEventListener("click", function () {
        var on = bird.toggle();
        document.querySelectorAll("[data-bird]").forEach(function (x) { x.classList.toggle("is-on", !!on); });
      });
    });
    var bn = document.querySelector(".bird-now");
    if (bn) bn.innerHTML = '<span class="bars"><i></i><i></i><i></i><i></i><i></i></span><em>соловей поёт</em>';
  }

  /* ---------- бегущая строка ---------- */
  function initMarquee() {
    var track = document.querySelector(".marquee-track");
    if (!track || track.dataset.clone) return;
    var html = track.innerHTML;
    track.innerHTML = html + html;
    track.dataset.clone = "1";
  }

  /* ---------- счётчики ---------- */
  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length) return;
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, to = parseFloat(el.dataset.count), st = performance.now(), dur = 1300;
        (function step(now) {
          var p = Math.min(1, (now - st) / dur);
          var e = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(to * e).toLocaleString("ru-RU");
          if (p < 1) requestAnimationFrame(step);
        })(st);
        io.unobserve(el);
      });
    }, { threshold: 0.5 });
    els.forEach(function (e) { io.observe(e); });
  }

  window.Keats = { store: store, bird: bird, reduce: reduce };

  document.addEventListener("DOMContentLoaded", function () {
    initTheme(); initHead(); initReveal(); initMotes(); initBird(); initMarquee(); initCounters();
  });
})();
