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
    var overlay = document.getElementById("opening-overlay");
    var video = document.getElementById("opening-video");
    if (!overlay || !video) return;

    function remember() {
      try { sessionStorage.setItem("openingPlayed", "true"); } catch (error) {}
    }

    function clearIntro() {
      var blocked = document.querySelectorAll(".site-header, #main, .site-footer, .dock");
      for (var i = 0; i < blocked.length; i++) blocked[i].removeAttribute("inert");
      root.classList.remove("has-intro");
      if (overlay.parentNode) overlay.remove();
    }

    var played = false;
    try { played = sessionStorage.getItem("openingPlayed") === "true"; } catch (error) {}
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (played || reduce) {
      clearIntro();
      return;
    }

    var blocked = document.querySelectorAll(".site-header, #main, .site-footer, .dock");
    var closed = false;
    var safety = window.setTimeout(hide, 5000);
    for (var b = 0; b < blocked.length; b++) blocked[b].setAttribute("inert", "");

    function finish() {
      if (closed) return;
      closed = true;
      window.clearTimeout(safety);
      document.removeEventListener("keydown", onKey);
      remember();
      clearIntro();
    }

    function hide() {
      if (closed || overlay.classList.contains("is-hidden")) return;
      overlay.classList.add("is-hidden");
      var done = false;
      function after(event) {
        if (done) return;
        if (event && event.propertyName && event.propertyName !== "opacity") return;
        done = true;
        finish();
      }
      overlay.addEventListener("transitionend", after);
      window.setTimeout(after, 900);
    }

    function onKey(event) {
      if (event.key === "Escape") hide();
    }

    video.addEventListener("ended", hide);
    video.addEventListener("error", hide);
    var source = video.querySelector("source");
    if (source) source.addEventListener("error", hide);
    var skip = overlay.querySelector(".opening-skip");
    if (skip) skip.addEventListener("click", hide);
    document.addEventListener("keydown", onKey);

    var playAttempt = video.play();
    if (playAttempt && playAttempt.catch) playAttempt.catch(function () {});
  }
})();
