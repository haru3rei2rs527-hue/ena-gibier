(function () {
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
})();
