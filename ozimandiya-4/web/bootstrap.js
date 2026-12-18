(function () {
  try {
    var raw = window.localStorage.getItem("ozymandias:reading:v1");
    if (!raw) return;
    var saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return;
    var d = document.documentElement;
    if (["parchment", "sepia", "night"].indexOf(saved.theme) !== -1) {
      d.setAttribute("data-theme", saved.theme);
    }
    var fs = Number(saved.fs);
    if (fs >= 1 && fs <= 5) d.setAttribute("data-fs", String(Math.round(fs)));
    if (saved.linenums === false) d.setAttribute("data-linenums", "off");
    if (saved.parallel === true) d.setAttribute("data-parallel", "on");
  } catch (e) {}
})();
