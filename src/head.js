// Runs in every page's <head>, before anything is drawn (vite.config.ts writes it in): the light or dark theme,
// its switch, and the phone menu. Kept tiny and free of imports.
(function () {
  var root = document.documentElement, mq = matchMedia("(prefers-color-scheme: dark)");
  function saved() { try { return localStorage.getItem("pp-theme"); } catch (e) { return null; } }
  function show(theme) {
    root.dataset.theme = theme;
    // The browser's own bar: the two tags follow the device; a chosen theme sets both.
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      m.content = saved() ? (theme === "dark" ? "#0a1017" : "#ffffff") : (/dark/.test(m.media) ? "#0a1017" : "#ffffff");
    });
    var b = document.getElementById("theme-toggle");
    if (b) b.title = theme === "dark" ? "Switch to the light theme" : "Switch to the dark theme", b.setAttribute("aria-label", b.title);
  }
  function apply() { show(saved() || (mq.matches ? "dark" : "light")); }
  function menu(open, focus) {
    var b = document.getElementById("menu-toggle");
    if (!b || (b.getAttribute("aria-expanded") === "true") === open) return;
    b.setAttribute("aria-expanded", String(open));
    b.setAttribute("aria-label", open ? "Close the menu" : "Menu");
    if (open) document.querySelector("#site-nav a").focus(); // the links come before the button, so start at the first
    else if (focus) b.focus();
  }
  apply();
  mq.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", apply);
  document.addEventListener("click", function (e) {
    var t = e.target instanceof Element ? e.target : null;
    if (t && t.closest("#theme-toggle")) {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      // A choice that matches the device is not kept, so the page goes back to following the device.
      try { next === (mq.matches ? "dark" : "light") ? localStorage.removeItem("pp-theme") : localStorage.setItem("pp-theme", next); } catch (err) {}
      show(next);
    }
    var b = t && t.closest("#menu-toggle");
    menu(b ? b.getAttribute("aria-expanded") !== "true" : false, !!b);
  });
  // Tabbing out of the header closes the menu, so it never covers what has the focus.
  document.addEventListener("focusin", function (e) { if (!(e.target instanceof Element && e.target.closest(".site"))) menu(false, false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") menu(false, true); });
})();
