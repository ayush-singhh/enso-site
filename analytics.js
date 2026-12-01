/* Google Analytics 4 for windchimesapp.com, shared by every page.
 *
 * To switch it on, paste your Measurement ID below (GA4 > Admin > Data streams > your web
 * stream, looks like G-ABC123XYZ4). While GA_ID is empty this file does nothing.
 *
 * Privacy choices, kept in step with /privacy:
 *  - No ad features: Google signals and ad personalization are off, ad consent is denied.
 *  - In the EEA, UK and Switzerland, analytics cookies are denied (no consent banner here).
 *  - Skipped entirely when the browser sends Do Not Track or Global Privacy Control.
 *  - Skipped on localhost, so testing doesn't pollute the numbers.
 *
 * Exposes window.ensoTrack(name, params, done, maxWaitMs): sends an event and calls `done`
 * once it has gone out (or after maxWaitMs, or at once if analytics is off). The download
 * page uses it so the redirect to the App Store doesn't cut the event off.
 */
(function () {
  var GA_ID = "G-XQZM23R7JR";

  var w = window;
  var nav = navigator;
  var optedOut = nav.doNotTrack === "1" || w.doNotTrack === "1" || nav.globalPrivacyControl === true;
  var local = /^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test(location.hostname);
  var live = /^G-[A-Z0-9]{4,}$/.test(GA_ID) && !optedOut && !local;

  w.ensoTrack = function (name, params, done, maxWait) {
    var finished = false;
    function finish() { if (!finished) { finished = true; if (done) done(); } }
    if (!live) { finish(); return; }
    var p = {};
    for (var k in (params || {})) p[k] = params[k];
    if (done) {
      var wait = maxWait || 500;
      p.event_callback = finish;
      p.event_timeout = wait;
      setTimeout(finish, wait); // gtag.js blocked or slow: don't strand the visitor
    }
    gtag("event", name, p);
  };

  if (!live) return;

  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }

  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
  });
  gtag("consent", "default", {
    analytics_storage: "denied",
    region: ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
             "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
             "IS", "LI", "NO", "GB", "CH"]
  });

  gtag("js", new Date());
  gtag("config", GA_ID, {
    transport_type: "beacon", // survives the page navigating away (App Store, waitlist form)
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
  document.head.appendChild(s);

  // Count clicks on the store and waitlist links wherever they appear on the site.
  var campaign = (new URLSearchParams(location.search).get("c") || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 40);
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.href || "";
    var name = /^https:\/\/apps\.apple\.com\//.test(href) ? "app_store_click"
             : /^https:\/\/docs\.google\.com\/forms\//.test(href) ? "waitlist_click"
             : "";
    if (!name) return;
    gtag("event", name, { page_path: location.pathname, campaign: campaign || undefined });
  }, true);
})();
