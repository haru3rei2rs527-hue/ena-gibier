(function () {
  initIntro();

  var config = window.SITE_CONFIG || {};
  var url = (config.url || "").replace(/\/$/, "");
  var imagePath = config.ogImage || "";
  var canonical = document.querySelector('link[rel="canonical"]');
  var ogUrl = document.querySelector('meta[property="og:url"]');
  var ogImage = document.querySelector('meta[property="og:image"]');
  var robots = document.querySelector('meta[name="robots"]');

  if (url && canonical) canonical.setAttribute("href", url + "/");
  if (url && ogUrl) ogUrl.setAttribute("content", url + "/");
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
    var safety = window.setTimeout(finish, 7000);

    for (var b = 0; b < blocked.length; b++) blocked[b].setAttribute("inert", "");

    function finish() {
      if (closed) return;
      closed = true;
      window.clearTimeout(safety);
      document.removeEventListener("keydown", onKey);
      for (var i = 0; i < blocked.length; i++) blocked[i].removeAttribute("inert");
      root.classList.remove("has-intro", "intro-leaving");
      root.style.removeProperty("--intro-move");
      if (intro.parentNode) intro.remove();
    }

    function leave(skipFast) {
      if (leaving || closed) return;
      leaving = true;
      var moveMs = skipFast ? 520 : 1180;
      if (mark) {
        mark.style.animation = "none";
        mark.style.opacity = "1";
        mark.style.transform = "none";
      }
      var names = intro.querySelectorAll(".intro__name, .intro__sub, .intro__skip");
      for (var n = 0; n < names.length; n++) {
        names[n].style.animation = "none";
        names[n].style.opacity = "1";
      }
      window.requestAnimationFrame(function () {
        if (closed) return;
        root.style.setProperty("--intro-move", moveMs + "ms");
        root.classList.add("intro-leaving");
        for (var i = 0; i < names.length; i++) {
          names[i].style.transition = "opacity 0.28s linear";
          names[i].style.opacity = "0";
        }
        if (mark) {
          mark.animate([
            { opacity: 1, transform: "scale(1)", offset: 0 },
            { opacity: 1, transform: "scale(1.01)", offset: 0.42 },
            { opacity: 0, transform: "scale(1.03)", offset: 0.66 },
            { opacity: 0, transform: "scale(1.03)", offset: 1 }
          ], { duration: moveMs, easing: "linear", fill: "forwards" });
        }
        window.setTimeout(finish, moveMs + 60);
      });
    }

    var hold = window.setTimeout(function () {
      leave(false);
    }, 1560);

    function requestSkip() {
      window.clearTimeout(hold);
      leave(true);
    }

    function onKey(event) {
      if (event.key === "Escape") requestSkip();
    }

    intro.addEventListener("click", requestSkip);
    document.addEventListener("keydown", onKey);
  }
})();
