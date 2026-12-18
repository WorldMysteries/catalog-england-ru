/* ============================================================
   Читалка оды: режимы, примечания, чтение вслух
   ============================================================ */
(function () {
  "use strict";

  var K = window.Keats || {};
  var store = K.store || { get: function (k, d) { return d; }, set: function () {} };

  var reader = document.getElementById("reader");
  if (!reader) return;

  var stanzas = Array.prototype.slice.call(document.querySelectorAll(".stanza"));
  var root = document.documentElement;

  /* ---------- режим текста ---------- */
  function setMode(m) {
    reader.setAttribute("data-mode", m);
    store.set("mode", m);
    document.querySelectorAll("[data-mode]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.mode === m ? "true" : "false");
    });
  }
  document.querySelectorAll("[data-mode]").forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.dataset.mode); });
  });
  setMode(store.get("mode", "en"));

  /* ---------- размер и интервал ---------- */
  var fs = store.get("fs", 100);
  var lh = store.get("lh", 1.95);

  function applyFs() {
    fs = Math.max(82, Math.min(140, fs));
    root.style.setProperty("--fs-reader", "calc(clamp(1.06rem, .55vw + .95rem, 1.3rem) * " + (fs / 100) + ")");
    var v = document.getElementById("fsVal");
    if (v) v.textContent = fs + "%";
    store.set("fs", fs);
  }
  function applyLh() {
    lh = Math.max(1.5, Math.min(2.6, Math.round(lh * 20) / 20));
    root.style.setProperty("--lh-reader", lh);
    var v = document.getElementById("lhVal");
    if (v) v.textContent = lh.toFixed(2).replace(/0$/, "");
    store.set("lh", lh);
  }
  document.querySelectorAll("[data-fs]").forEach(function (b) {
    b.addEventListener("click", function () { fs += b.dataset.fs === "+" ? 8 : -8; applyFs(); });
  });
  document.querySelectorAll("[data-lh]").forEach(function (b) {
    b.addEventListener("click", function () { lh += b.dataset.lh === "+" ? .12 : -.12; applyLh(); });
  });
  applyFs(); applyLh();

  /* ---------- примечания ---------- */
  stanzas.forEach(function (st) {
    var box = st.querySelector(".note-box");
    var sups = st.querySelectorAll(".sup");
    sups.forEach(function (s, i) {
      s.setAttribute("tabindex", "0");
      s.setAttribute("role", "button");
      s.setAttribute("aria-label", "Примечание " + (i + 1));
      s.addEventListener("click", function (e) {
        e.preventDefault();
        openNotes(st);
        var n = box.children[i];
        if (n) {
          n.scrollIntoView({ behavior: K.reduce ? "auto" : "smooth", block: "center" });
          n.style.borderColor = "var(--gold)";
          setTimeout(function () { n.style.borderColor = ""; }, 1400);
        }
      });
      s.addEventListener("mouseenter", function () { tip(s); });
      s.addEventListener("focus", function () { tip(s); });
      s.addEventListener("mouseleave", hideTip);
      s.addEventListener("blur", hideTip);
    });
    var btn = st.querySelector("[data-notes-toggle]");
    if (btn) btn.addEventListener("click", function () { toggleNotes(st); });
  });

  function buildNotes(st) {
    var box = st.querySelector(".note-box");
    if (!box || box.dataset.built) return box;
    st.querySelectorAll(".sup").forEach(function (s, i) {
      var d = document.createElement("div");
      d.className = "note";
      d.innerHTML = "<b>Строка " + lineIndexOf(s) + " · примечание " + (i + 1) + "</b>" + s.dataset.note;
      box.appendChild(d);
    });
    box.dataset.built = "1";
    return box;
  }
  function lineIndexOf(sup) {
    var ln = sup.closest(".ln");
    var parent = ln.parentNode;
    return Array.prototype.indexOf.call(parent.children, ln) + 1;
  }
  function toggleNotes(st) {
    var box = buildNotes(st);
    var open = !box.hidden;
    box.hidden = open;
    var btn = st.querySelector("[data-notes-toggle]");
    if (btn) btn.classList.toggle("is-on", !open);
  }
  function openNotes(st) {
    var box = buildNotes(st);
    box.hidden = false;
    var btn = st.querySelector("[data-notes-toggle]");
    if (btn) btn.classList.add("is-on");
  }

  var allBtn = document.querySelector("[data-notes-all]");
  if (allBtn) allBtn.addEventListener("click", function () {
    var anyClosed = stanzas.some(function (s) { var b = s.querySelector(".note-box"); return b && b.hidden; });
    stanzas.forEach(function (s) {
      var box = buildNotes(s);
      box.hidden = !anyClosed;
      var btn = s.querySelector("[data-notes-toggle]");
      if (btn) btn.classList.toggle("is-on", anyClosed);
    });
    allBtn.classList.toggle("is-on", anyClosed);
  });

  /* ---------- всплывающая справка ---------- */
  var tipEl = null;
  function tip(s) {
    hideTip();
    tipEl = document.createElement("div");
    tipEl.className = "tip";
    tipEl.innerHTML = "<b>примечание · строфа " + (s.closest(".stanza").dataset.rn) + ", строка " + lineIndexOf(s) + "</b>" + s.dataset.note;
    document.body.appendChild(tipEl);
    var r = s.getBoundingClientRect();
    tipEl.style.left = Math.min(window.innerWidth - 300, Math.max(12, r.left - 20)) + "px";
    tipEl.style.top = (r.bottom + 10) + "px";
    requestAnimationFrame(function () { tipEl.classList.add("on"); });
  }
  function hideTip() { if (tipEl) { tipEl.remove(); tipEl = null; } }
  window.addEventListener("scroll", hideTip, { passive: true });

  /* ---------- активная строфа в рельсе ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".rail a"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id); });
        store.set("last", { id: e.target.id, rn: e.target.dataset.rn, first: e.target.dataset.first });
      });
    }, { rootMargin: "-40% 0px -50% 0px" });
    stanzas.forEach(function (s) { io.observe(s); });
  }

  /* ---------- чтение вслух ---------- */
  var synth = window.speechSynthesis || null;
  var voice = null, speaking = false, queue = [], qi = 0, pauseReq = false;

  function pickVoice() {
    if (!synth) return;
    var vs = synth.getVoices();
    if (!vs || !vs.length) return;
    voice = vs.filter(function (v) { return /en[-_]GB/i.test(v.lang) && /female|Serena|Kate|Sonia/i.test(v.name); })[0]
         || vs.filter(function (v) { return /en[-_]GB/i.test(v.lang); })[0]
         || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || vs[0];
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }

  function stanzaText(st) {
    return Array.prototype.map.call(st.querySelectorAll(".orig .ln"), function (l) {
      var c = l.cloneNode(true);
      var s = c.querySelector(".sup"); if (s) s.remove();
      return c.textContent.trim();
    }).join("\n");
  }
  function clearHi() { stanzas.forEach(function (s) { s.classList.remove("is-reading"); }); }

  function speak(list) {
    if (!synth) { flash("Чтение вслух не поддерживается в этом браузере"); return; }
    stopSpeak();
    queue = list.slice(); qi = 0; speaking = true;
    var btn = document.querySelector("[data-speak-all]");
    if (btn) btn.classList.add("is-on");
    next();
  }
  function next() {
    if (!speaking) return;
    if (qi >= queue.length) { stopSpeak(); return; }
    var st = queue[qi];
    clearHi();
    st.classList.add("is-reading");
    st.scrollIntoView({ behavior: K.reduce ? "auto" : "smooth", block: "center" });
    var u = new SpeechSynthesisUtterance(stanzaText(st));
    u.lang = "en-GB"; u.rate = 0.86; u.pitch = 0.95;
    if (voice) u.voice = voice;
    u.onend = function () { if (speaking) { qi++; next(); } };
    u.onerror = function () { stopSpeak(); };
    synth.speak(u);
  }
  function stopSpeak() {
    speaking = false; queue = []; qi = 0;
    if (synth) synth.cancel();
    clearHi();
    var btn = document.querySelector("[data-speak-all]");
    if (btn) btn.classList.remove("is-on");
  }
  function flash(msg) {
    var n = document.querySelector(".bird-now");
    if (!n) return;
    n.innerHTML = "<em>" + msg + "</em>";
    n.classList.add("on");
    setTimeout(function () { n.classList.remove("on"); }, 2600);
  }

  var all = document.querySelector("[data-speak-all]");
  if (all) all.addEventListener("click", function () {
    if (speaking) { stopSpeak(); flash("чтение остановлено"); }
    else { speak(stanzas); }
  });
  stanzas.forEach(function (st) {
    var b = st.querySelector("[data-speak]");
    if (!b) return;
    b.addEventListener("click", function () {
      if (speaking && queue[qi] === st) { stopSpeak(); flash("остановлено"); return; }
      speak([st]);
      var i = stanzas.indexOf(st);
      store.set("last", { id: st.id, rn: st.dataset.rn, first: st.dataset.first });
      b.classList.add("is-on");
      setTimeout(function () { b.classList.remove("is-on"); }, 1200);
      void i;
    });
  });
  window.addEventListener("beforeunload", function () { if (synth) synth.cancel(); });

  /* ---------- клавиатура ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input,textarea")) return;
    if (e.key === "j" || e.key === "J" || e.key === "л") { go(1); }
    else if (e.key === "k" || e.key === "K" || e.key === "т") { go(-1); }
    else if (e.key === "Escape") { hideTip(); stopSpeak(); }
    else if (e.shiftKey && e.code === "Space") {
      e.preventDefault();
      if (!synth) return;
      if (synth.paused && !pauseReq) { synth.resume(); }
      else if (synth.speaking) { synth.pause(); pauseReq = true; }
      else { speak(stanzas); }
    }
  });
  function go(d) {
    var cur = stanzas.filter(function (s) { return s.classList.contains("is-reading"); })[0];
    if (!cur) {
      var y = window.scrollY + 200;
      cur = stanzas.filter(function (s) { return s.offsetTop <= y; }).pop() || stanzas[0];
    }
    var i = Math.max(0, Math.min(stanzas.length - 1, stanzas.indexOf(cur) + d));
    location.hash = "#" + stanzas[i].id;
    stanzas[i].scrollIntoView({ behavior: K.reduce ? "auto" : "smooth", block: "start" });
  }

  /* ---------- переход по якорю ---------- */
  if (location.hash) {
    var t = document.querySelector(location.hash);
    if (t && t.classList.contains("stanza")) {
      setTimeout(function () { t.scrollIntoView({ block: "start" }); openNotes(t); }, 120);
    }
  }
})();
