(function () {
  initIntro();

  var config = window.SITE_CONFIG || {};
  var url = (config.url || "").replace(/\/$/, "");
  var imagePath = config.ogImage || "";
  var canonical = document.querySelector('link[rel="canonical"]');
  var ogUrl = document.querySelector('meta[property="og:url"]');
  var ogImage = document.querySelector('meta[property="og:image"]');
  var robots = document.querySelector('meta[name="robots"]');

  var path = location.pathname.replace(/index\.html$/, "");
  if (!path) path = "/";
  if (url && canonical) canonical.setAttribute("href", url + path);
  if (url && ogUrl) ogUrl.setAttribute("content", url + path);
  if (ogImage && imagePath) {
    ogImage.setAttribute("content", url ? url + imagePath : imagePath);
  }
  if (robots) {
    robots.setAttribute("content", config.noindex ? "noindex" : "index,follow");
  }

  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav.addEventListener("click", function (event) {
    if (!event.target.closest("a")) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  });

  function initIntro() {
    var root = document.documentElement;
    var intro = document.getElementById("intro");
    if (!intro) return;

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      root.classList.remove("has-intro");
      intro.remove();
      return;
    }

    var mark = intro.querySelector(".intro__mark");
    var blocked = document.querySelectorAll(".site-header, #main, .site-footer, .dock");
    var closed = false;
    var leaving = false;
    var charge = null;
    var doneTimer = null;
    var safety = window.setTimeout(finish, 7000);

    for (var b = 0; b < blocked.length; b++) blocked[b].setAttribute("inert", "");

    function finish() {
      if (closed) return;
      closed = true;
      window.clearTimeout(safety);
      window.clearTimeout(hold);
      window.clearTimeout(doneTimer);
      document.removeEventListener("keydown", onKey);
      for (var i = 0; i < blocked.length; i++) blocked[i].removeAttribute("inert");
      root.classList.remove("has-intro", "intro-leaving", "is-impact");
      root.style.removeProperty("--intro-move");
      if (charge) charge.cancel();
      if (intro.parentNode) intro.remove();
    }

    function play(skipFast) {
      if (leaving || closed) return;
      leaving = true;
      window.clearTimeout(hold);
      var moveMs = skipFast ? 420 : 1880;
      root.style.setProperty("--intro-move", moveMs + "ms");
      root.classList.add("intro-leaving");
      if (mark) {
        if (charge) charge.cancel();
        charge = mark.animate(skipFast ? [
          { opacity: 1, transform: "translate3d(0, 0, 0) scale(0.8)" },
          { opacity: 0, transform: "translate3d(0, -20px, 0) scale(2.4)" }
        ] : [
          { opacity: 0, transform: "translate3d(0, 48px, 0) scale(0.08)", offset: 0 },
          { opacity: 1, transform: "translate3d(0, 40px, 0) scale(0.12)", offset: 0.05 },
          { opacity: 1, transform: "translate3d(0, 30px, 0) scale(0.18)", offset: 0.22 },
          { opacity: 1, transform: "translate3d(0, 18px, 0) scale(0.3)", offset: 0.42 },
          { opacity: 1, transform: "translate3d(0, 6px, 0) scale(0.58)", offset: 0.58 },
          { opacity: 1, transform: "translate3d(0, -2px, 0) scale(1.2)", offset: 0.74 },
          { opacity: 1, transform: "translate3d(0, -8px, 0) scale(2.15)", offset: 0.86 },
          { opacity: 1, transform: "translate3d(0, -16px, 0) scale(2.7)", offset: 0.94 },
          { opacity: 0, transform: "translate3d(0, -42px, 0) scale(3.7)", offset: 1 }
        ], {
          duration: moveMs,
          easing: "linear",
          fill: "forwards"
        });
      }
      if (!skipFast) {
        window.setTimeout(function () {
          if (!closed) root.classList.add("is-impact");
        }, Math.round(moveMs * 0.84));
      }
      window.clearTimeout(doneTimer);
      doneTimer = window.setTimeout(finish, moveMs + (skipFast ? 60 : 640));
    }

    var hold = window.setTimeout(function () {
      play(false);
    }, 140);

    function requestSkip() {
      if (charge) charge.cancel();
      leaving = false;
      play(true);
    }

    function onKey(event) {
      if (event.key === "Escape") requestSkip();
    }

    intro.addEventListener("click", requestSkip);
    document.addEventListener("keydown", onKey);
  }
})();
