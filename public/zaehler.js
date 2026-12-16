/* Eigener Seitenzähler v2 (netlify/functions/_zaehler/kern.ts, übernommen von HV). Läuft ohne Einwilligung:
 * kein Cookie, nichts auf dem Gerät gespeichert, keine IP – nur Pfad, Domain der
 * Herkunft, Vorseite auf dieser Website, sichtbare Sekunden, Fenstergröße,
 * Scrolltiefe, gesehene Abschnitte und Partnerplätze, Ladezeit, Domain eines
 * angeklickten Links, genutzte Werkzeuge und Fehler der eigenen Skripte.
 * Gespeichert werden nur Tagessummen. */
(function () {
  try {
    if (!navigator.sendBeacon || navigator.webdriver || window.hvZ) return;
    var send = function (o) { try { navigator.sendBeacon("/zaehler/hit", JSON.stringify(o)); } catch (e) {} };
    var NAME = /^[a-z0-9-]{1,30}$/;
    var width = innerWidth < 768 ? "m" : innerWidth < 1100 ? "t" : "d";
    var path, hard, depth, seen, shown, left, places, sections, order, used, errs;
    var lcp, cls = 0, inp, io = null;

    var measure = function () {
      var h = document.documentElement.scrollHeight;
      if (h > 0) depth = Math.max(depth, Math.min(100, Math.round(((scrollY + innerHeight) / h) * 100)));
    };

    // Abschnitte (data-abschnitt) und Partnerplätze (a[data-platz]), sobald sie zur Hälfte
    // im Bild sind – bei hohen Abschnitten, sobald sie das halbe Fenster füllen
    var watch = function () {
      if (!io) return;
      [].forEach.call(document.querySelectorAll("[data-abschnitt], a[data-platz]"), function (el) {
        if (el.zGesehen === path) return;
        el.zGesehen = path;
        var a = el.getAttribute("data-abschnitt");
        if (a && NAME.test(a) && order.indexOf(a) < 0 && order.length < 12) order.push(a);
        io.observe(el);
      });
    };
    try {
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(function (list) {
          list.forEach(function (en) {
            if (!en.isIntersecting) return;
            var halb = en.intersectionRatio >= 0.5 || en.intersectionRect.height >= innerHeight * 0.5;
            if (!halb || en.target.zGesehen !== path) return;
            io.unobserve(en.target);
            var a = en.target.getAttribute("data-abschnitt"), p = en.target.getAttribute("data-platz");
            if (a && NAME.test(a)) sections[a] = true;
            if (p && NAME.test(p)) places[p] = true;
          });
        }, { threshold: [0, 0.1, 0.25, 0.5] });
      }
    } catch (e) {}

    var start = function (from, soft) {
      path = location.pathname; hard = !soft; depth = 0; seen = 0; left = false;
      places = {}; sections = {}; order = []; used = {}; errs = 0;
      shown = document.visibilityState === "visible" ? Date.now() : 0;
      var o = { t: "v", p: path, w: width };
      if (soft) { o.n = 1; o.f = from; } else {
        try {
          if (document.referrer) {
            var r = new URL(document.referrer);
            o.r = r.hostname;
            if (r.hostname === location.hostname) o.f = r.pathname;
          }
        } catch (e) {}
        try { o.u = new URLSearchParams(location.search).get("utm_source") || ""; } catch (e) {}
      }
      send(o);
      var bereit = function () {
        if (location.pathname !== path) return;
        watch(); measure();
        if (!used["seite-fehlt"] && document.querySelector("[data-seite-fehlt]")) { used["seite-fehlt"] = true; send({ t: "x", p: path, k: "seite-fehlt" }); }
      };
      setTimeout(bereit, soft ? 300 : 0);
      setTimeout(bereit, 1500);
    };

    var leave = function () {
      if (left) return;
      left = true;
      if (shown) { seen += Date.now() - shown; shown = 0; }
      measure();
      var o = { t: "l", p: path, d: Math.round(seen / 1000), s: depth, w: width };
      if (hard) {
        o.cls = Math.round(cls * 1000);
        if (lcp != null) o.lcp = Math.round(lcp);
        if (inp != null) o.inp = Math.round(inp);
      }
      var ap = Object.keys(places), ab = order.filter(function (a) { return sections[a]; });
      if (ap.length) o.ap = ap.slice(0, 8);
      if (ab.length) o.ab = ab;
      send(o);
    };

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") { if (!left) shown = Date.now(); return; }
      leave();
    });
    addEventListener("pagehide", leave);

    var queued = false;
    addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; measure(); });
    }, { passive: true });

    var observe = function (type, fn, opts) {
      try { new PerformanceObserver(function (l) { l.getEntries().forEach(fn); }).observe(Object.assign({ type: type, buffered: true }, opts)); } catch (e) {}
    };
    observe("largest-contentful-paint", function (e) { lcp = e.startTime; });
    observe("layout-shift", function (e) { if (!e.hadRecentInput) cls += e.value; });
    observe("event", function (e) { if (e.interactionId) inp = Math.max(inp || 0, e.duration); }, { durationThreshold: 40 });

    // Seitenwechsel ohne Neuladen (Next.js): erst die alte Seite abschließen, dann die neue zählen
    var nav = function () {
      if (location.pathname === path) return;
      var old = path;
      leave();
      start(old, true);
    };
    ["pushState", "replaceState"].forEach(function (m) {
      var orig = history[m];
      history[m] = function () { var r = orig.apply(this, arguments); setTimeout(nav, 0); return r; };
    });
    addEventListener("popstate", function () { setTimeout(nav, 0); });

    // Links nach außen: Partner (rel=sponsored), Quellen, andere Seiten – nur die Domain
    var clicked = function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
      if (!a) return;
      var u;
      try { u = new URL(a.href, location.href); } catch (e) { return; }
      if (!/^https?:$/.test(u.protocol)) return;
      var own = u.hostname === location.hostname, pdf = /\.pdf$/i.test(u.pathname);
      // ki-standheute: Partnerlinks laufen über die eigene Adresse /go/<slug>; gezählt wird der Slug
      var go = own && /^\/go\/[a-z0-9-]{1,60}$/.test(u.pathname) ? u.pathname.slice(4) : "";
      if (own && !pdf && !go) return;
      var kind = go || /sponsored/.test(a.rel) ? "partner" : pdf || a.closest("[data-quelle], cite") ? "quelle" : "extern";
      var hit = { t: "k", p: path, k: kind, q: go || u.hostname };
      var place = kind === "partner" ? a.getAttribute("data-platz") : null;
      if (place && NAME.test(place)) hit.pl = place;
      send(hit);
    };
    document.addEventListener("click", clicked, true);
    document.addEventListener("auxclick", function (ev) { if (ev.button === 1) clicked(ev); }, true);

    // Werkzeuge und Ziele: einmal je Name und Aufruf
    var tool = function (name, detail) {
      if (!name || !NAME.test(name) || used[name]) return;
      used[name] = true;
      var o = { t: "x", p: path, k: name };
      if (detail) o.q = String(detail).slice(0, 40);
      send(o);
    };
    var toolEv = function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest("[data-z]") : null;
      if (el) tool(el.getAttribute("data-z"));
    };
    document.addEventListener("input", toolEv, true);
    document.addEventListener("click", toolEv, true);
    window.hvZ = tool;

    // Fehler der eigenen Skripte, höchstens 3 je Aufruf; der Server kürzt und entfernt Zahlen und Zitate
    addEventListener("error", function (ev) {
      if (errs >= 3 || !ev.filename || ev.filename.indexOf(location.origin) !== 0 || !ev.message) return;
      errs++;
      send({ t: "e", p: path, m: String(ev.message).slice(0, 200) });
    });

    start("", false);
  } catch (e) {}
})();
