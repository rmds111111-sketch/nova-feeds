/*
 * Nova Buddy AI — "One Minute AI — Lesson of the Day" embeddable widget.
 *
 * Host sites paste:
 *   <div id="nova-lesson-widget"></div>
 *   <script src="https://YOUR-HOST/nova-lesson-widget.js" async></script>
 *
 * The widget loads lessons.json from the same folder as this script
 * (override with data-lessons="https://.../lessons.json" on the script tag),
 * picks the lesson of the day deterministically from the date, and renders
 * a small self-styled card. No tracking, no cookies, no dependencies.
 */
(function () {
  "use strict";

  var ACCENT = "#22c55e";
  var SITE_URL = "https://novabuddyai.com";

  // Find this script tag so we can locate lessons.json next to it.
  var scriptEl = document.currentScript;
  if (!scriptEl) {
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      if ((scripts[i].src || "").indexOf("nova-lesson-widget") !== -1) {
        scriptEl = scripts[i];
        break;
      }
    }
  }

  function lessonsUrl() {
    if (scriptEl && scriptEl.getAttribute("data-lessons")) {
      return scriptEl.getAttribute("data-lessons");
    }
    if (scriptEl && scriptEl.src) {
      return scriptEl.src.replace(/nova-lesson-widget(\.min)?\.js(\?.*)?$/, "lessons.json");
    }
    return "lessons.json";
  }

  // Mount point: the host's <div id="nova-lesson-widget"> if present,
  // otherwise a fresh div inserted right after the script tag.
  function mountPoint() {
    var existing = document.getElementById("nova-lesson-widget");
    if (existing) return existing;
    var div = document.createElement("div");
    div.id = "nova-lesson-widget";
    if (scriptEl && scriptEl.parentNode) {
      scriptEl.parentNode.insertBefore(div, scriptEl.nextSibling);
    } else {
      document.body.appendChild(div);
    }
    return div;
  }

  function el(tag, cssText, text) {
    var node = document.createElement(tag);
    if (cssText) node.style.cssText = cssText;
    if (text != null) node.textContent = text;
    return node;
  }

  function render(container, lesson) {
    container.innerHTML = "";

    var card = el("div",
      "box-sizing:border-box;max-width:420px;margin:0 auto;padding:16px 18px;" +
      "border:1px solid #e5e7eb;border-top:4px solid " + ACCENT + ";border-radius:12px;" +
      "background:#ffffff;color:#1f2937;" +
      "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;" +
      "box-shadow:0 1px 3px rgba(0,0,0,0.08);text-align:left;");

    var header = el("div",
      "font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:" + ACCENT + ";margin:0 0 6px 0;",
      "One Minute AI \u2014 Lesson of the Day");

    var title = el("div",
      "font-size:18px;font-weight:700;line-height:1.3;margin:0 0 8px 0;color:#111827;",
      lesson.title);

    var body = el("p",
      "font-size:14px;line-height:1.55;margin:0 0 12px 0;color:#374151;",
      lesson.body);

    var link = el("a",
      "display:inline-block;font-size:14px;font-weight:600;color:#ffffff;background:" + ACCENT + ";" +
      "padding:8px 14px;border-radius:8px;text-decoration:none;",
      "Try it free at novabuddyai.com");
    link.href = SITE_URL;
    link.target = "_blank";
    link.rel = "noopener";

    var footer = el("div",
      "font-size:12px;color:#6b7280;margin-top:12px;",
      "One minute a day, that's all AI takes. \u00b7 Made in Canada \u00b7 Free at novabuddyai.com");

    card.appendChild(header);
    card.appendChild(title);
    card.appendChild(body);
    card.appendChild(link);
    card.appendChild(footer);
    container.appendChild(card);
  }

  function renderFallback(container) {
    container.innerHTML = "";
    var card = el("div",
      "box-sizing:border-box;max-width:420px;margin:0 auto;padding:16px 18px;" +
      "border:1px solid #e5e7eb;border-top:4px solid " + ACCENT + ";border-radius:12px;background:#ffffff;" +
      "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;text-align:left;");
    card.appendChild(el("div",
      "font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:" + ACCENT + ";margin-bottom:6px;",
      "One Minute AI \u2014 Lesson of the Day"));
    card.appendChild(el("p",
      "font-size:14px;line-height:1.55;color:#374151;margin:0 0 12px 0;",
      "Today's one-minute AI lesson is waiting for you at Nova Buddy AI."));
    var link = el("a",
      "font-size:14px;font-weight:600;color:" + ACCENT + ";text-decoration:underline;",
      "Free at novabuddyai.com");
    link.href = SITE_URL;
    link.target = "_blank";
    link.rel = "noopener";
    card.appendChild(link);
    container.appendChild(card);
  }

  function pickLesson(lessons) {
    // Deterministic by date: whole days since the Unix epoch (UTC),
    // so the same lesson shows all day and rotates through the bank.
    var dayIndex = Math.floor(Date.now() / 86400000);
    return lessons[dayIndex % lessons.length];
  }

  function init() {
    var container = mountPoint();
    if (!container) return;
    fetch(lessonsUrl(), { credentials: "omit" })
      .then(function (res) {
        if (!res.ok) throw new Error("lessons.json: " + res.status);
        return res.json();
      })
      .then(function (lessons) {
        if (!lessons || !lessons.length) throw new Error("lessons.json is empty");
        render(container, pickLesson(lessons));
      })
      .catch(function () {
        renderFallback(container);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
