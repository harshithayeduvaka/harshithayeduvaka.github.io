/* Google Tag Manager (GA4 lives inside the container) + Consent Mode v2 (basic) with a CNIL-style banner.
   - TAG_ID = the GTM container ID. While it is empty: no banner, no Google tag, nothing happens.
   - Google's tag (gtm.js) is only downloaded AFTER the visitor clicks Accept. Before that, no request
     goes to Google and no cookie is set. Refuse is as easy as Accept (CNIL rule).
   - The choice is kept for 6 months (CNIL recommends asking again after about 6 months).
   - "Cookie settings" in the footer reopens the banner so a visitor can change their mind.
   Loaded as a classic script in <head>, before app.js. */
(function () {
  var TAG_ID = "GTM-K5LQKK34";
  if (!/^GTM-[A-Z0-9]+$/.test(TAG_ID)) return;

  var KEY = "hy-consent", MAX_AGE = 1000 * 60 * 60 * 24 * 182;
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: "denied", wait_for_update: 500
  });

  var loaded = false;
  function loadGA() {
    if (loaded) return; loaded = true;
    gtag("consent", "update", { analytics_storage: "granted" });
    gtag("js", new Date());
    dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + TAG_ID;
    document.head.appendChild(s);
  }

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && (c.v === "granted" || c.v === "denied") && Date.now() - c.t < MAX_AGE) return c.v;
    } catch (e) {}
    return null;
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {} }

  function clearGACookies() {
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^_ga/.test(name)) {
        var host = location.hostname, parts = host.split(".");
        [host, "." + host, "." + parts.slice(-2).join(".")].forEach(function (d) {
          document.cookie = name + "=; Max-Age=0; path=/; domain=" + d;
        });
        document.cookie = name + "=; Max-Age=0; path=/";
      }
    });
  }

  var banner;
  function hide() { if (banner) banner.hidden = true; }
  function show() {
    if (!banner) {
      banner = document.createElement("section");
      banner.className = "consent";
      banner.setAttribute("role", "region");
      banner.setAttribute("aria-label", "Cookie choice");
      banner.innerHTML =
        '<p class="consent__text">Can I count your visit? With your OK, Google Analytics sets cookies so I can see which pages people read. Nothing is used for ads.</p>' +
        '<div class="consent__btns">' +
        '<button type="button" class="consent__btn" data-c="denied">Refuse</button>' +
        '<button type="button" class="consent__btn" data-c="granted">Accept</button>' +
        "</div>";
      banner.addEventListener("click", function (e) {
        var b = e.target.closest("[data-c]");
        if (!b) return;
        var v = b.getAttribute("data-c");
        var was = read();
        save(v);
        hide();
        if (v === "granted") loadGA();
        else {
          gtag("consent", "update", { analytics_storage: "denied" });
          clearGACookies();
          if (was === "granted" && loaded) location.reload(); // stop the tag already running on this page
        }
      });
      document.body.appendChild(banner);
    }
    banner.hidden = false;
  }

  function addFooterLink() {
    var f = document.querySelector("footer p");
    if (!f || document.getElementById("cookieSettings")) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "cookieSettings"; b.className = "footer__cookies";
    b.textContent = "Cookie settings";
    b.addEventListener("click", show);
    f.appendChild(document.createTextNode(" "));
    f.appendChild(b);
  }

  var choice = read();
  if (choice === "granted") loadGA();
  function init() { addFooterLink(); if (!choice) show(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
