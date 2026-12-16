/* KI StandHeute – Partnerlinks.
 * Unabhängigkeits-Regel: Die Auswahl richtet sich nur nach Modul, Finder-Antworten und Stichworten,
 * sortiert wird alphabetisch. Provisionen sind im Browser gar nicht bekannt und dürfen nie in die
 * Reihenfolge einfließen. scripts/check.mjs prüft das bei jedem Build.
 * Jeder Partnerlink wird ausschließlich über link()/card() erzeugt und trägt immer
 * rel="sponsored nofollow noopener" und das sichtbare Label „Anzeige“. */
(function (root) {
  "use strict";
  var MODULES = ["finder", "notiz-check", "agenten", "quiz", "lehrer", "kosten", "handbuch", "transparenz"];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  var byName = function (a, b) { return a.name.localeCompare(b.name, "de"); };
  var active = function (list) { return (list || []).filter(function (p) { return p && p.href; }); };

  /** Partner für ein Modul. Beim Finder nur passende Antworten: zuerst Priorität (Frage 3), dann Zweck (Frage 1). */
  function forModule(list, modul, opts) {
    opts = opts || {};
    var max = opts.max || 2;
    var hits = active(list).filter(function (p) { return (p.module || []).indexOf(modul) >= 0; });
    if (opts.finder) {
      var f = opts.finder, tiers = [[], []];
      hits.forEach(function (p) {
        var tags = p.finder || [];
        if (tags.indexOf(f.priority) >= 0) tiers[0].push(p);
        else if (tags.indexOf(f.use) >= 0) tiers[1].push(p);
      });
      return tiers[0].sort(byName).concat(tiers[1].sort(byName)).slice(0, max);
    }
    return hits.sort(byName).slice(0, max);
  }

  /** Lehrer-Zeile: feste Regel über Stichworte in der Frage, nie vom Modell erzeugt. */
  function forText(list, text, max) {
    var t = " " + String(text || "").toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, " ") + " ";
    var scored = active(list).filter(function (p) { return (p.module || []).indexOf("lehrer") >= 0; }).map(function (p) {
      var n = (p.stichworte || []).filter(function (w) { return t.indexOf(" " + w.toLowerCase() + " ") >= 0; }).length;
      return {p: p, n: n};
    }).filter(function (x) { return x.n > 0; });
    scored.sort(function (a, b) { return b.n - a.n || byName(a.p, b.p); });
    return scored.slice(0, max || 1).map(function (x) { return x.p; });
  }

  function href(p, modul) {
    if (p.direkt) return p.href;
    return p.href + (MODULES.indexOf(modul) >= 0 ? "?m=" + modul : "");
  }

  function link(p, modul) {
    return '<a class="aff" href="' + esc(href(p, modul)) + '" rel="sponsored nofollow noopener" target="_blank" data-partner="' + esc(p.slug) + '" data-modul="' + esc(modul) + '" data-platz="' + esc(modul) + '">' + esc(p.name) + ' <span class="ad-tag">Anzeige</span></a>';
  }

  var NOTE = 'Partnerlink: Bei einem Kauf erhalten wir ggf. eine Provision, du zahlst nicht mehr. <a href="/transparenz.html">So verdient KI StandHeute</a>';

  function card(p, modul) {
    return '<div class="affcard">' + link(p, modul) + '<span class="affdesc">' + esc(p.beschreibung) + '</span>' + (p.pflichttext ? '<small class="affduty">' + esc(p.pflichttext) + '</small>' : '') + '</div>';
  }

  /** Kasten mit Überschrift; leer, wenn kein aktiver Partner passt. */
  function box(title, partners, modul) {
    if (!partners.length) return "";
    return '<div class="affbox" data-affbox="' + esc(modul) + '"><div class="afftitle">' + esc(title) + '</div>' + partners.map(function (p) { return card(p, modul); }).join("") + '<small class="affnote">' + NOTE + '</small></div>';
  }

  function line(prefix, partners, modul) {
    if (!partners.length) return "";
    return '<div class="affline" data-affbox="' + esc(modul) + '"><span>' + esc(prefix) + '</span> ' + partners.map(function (p) { return link(p, modul) + ' – ' + esc(p.beschreibung); }).join(" · ") + ' <small class="affnote">' + NOTE + '</small></div>';
  }

  root.KIPartner = {MODULES: MODULES, forModule: forModule, forText: forText, link: link, card: card, box: box, line: line};
})(typeof window !== "undefined" ? window : globalThis);
