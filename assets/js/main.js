/* TKD Team Ying Sheng: Sprachumschaltung, Navigation, Formular, Galerie */
(function () {
  "use strict";

  var SITE = window.SITE || {};
  var EN = window.I18N_EN || {};

  // Deutsche Texte, die nur im Skript vorkommen
  var DE_JS = {
    "js.copied": "Kopiert",
    "js.trialSubject": "Probetraining TKD Team Ying Sheng",
    "js.sending": "Wird gesendet…",
    "js.success": "Danke! Deine Anmeldung wurde gesendet. Du bekommst eine Antwort per E-Mail.",
    "js.error": "Die Anmeldung konnte nicht gesendet werden. Bitte versuche es später noch einmal oder schreib uns eine E-Mail.",
    "js.invalid": "Bitte fülle alle Pflichtfelder aus und bestätige alle Einwilligungen.",
    "js.mailFallback": "Dein E-Mail-Programm öffnet sich mit der ausgefüllten Anmeldung. Bitte sende die E-Mail von dort ab.",
    "js.mailSubject": "Anmeldung Gürtelprüfung",
    "js.timeSuffix": " Uhr"
  };

  var lang = "de";
  var originals = new Map();      // Element -> deutscher Inhalt
  var originalAttrs = new Map();  // Element -> {attr: deutscher Wert}

  function t(key) {
    if (lang === "en" && Object.prototype.hasOwnProperty.call(EN, key)) return EN[key];
    return DE_JS[key] || "";
  }

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* Speicher nicht verfügbar */ }
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* ---------- Sprache ---------- */
  function captureOriginals() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      originals.set(el, el.innerHTML);
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      var map = {};
      el.getAttribute("data-i18n-attr").split(",").forEach(function (pair) {
        var attr = pair.split(":")[0].trim();
        map[attr] = el.getAttribute(attr);
      });
      originalAttrs.set(el, map);
    });
  }

  function applyLang(next) {
    lang = next === "en" ? "en" : "de";
    document.documentElement.lang = lang;

    originals.forEach(function (de, el) {
      var key = el.getAttribute("data-i18n");
      el.innerHTML = (lang === "en" && EN[key] != null) ? EN[key] : de;
    });
    originalAttrs.forEach(function (map, el) {
      el.getAttribute("data-i18n-attr").split(",").forEach(function (pair) {
        var parts = pair.split(":");
        var attr = parts[0].trim(), key = (parts[1] || "").trim();
        var value = (lang === "en" && EN[key] != null) ? EN[key] : map[attr];
        if (value != null) el.setAttribute(attr, value);
      });
    });

    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });

    updateMailtoLinks();
    renderNextExam();
    renderGallery();
  }

  function initialLang() {
    var param = new URLSearchParams(location.search).get("lang");
    if (param === "en" || param === "de") return param;
    var saved = read("lang");
    if (saved === "en" || saved === "de") return saved;
    return "de";
  }

  /* ---------- E-Mail-Links ---------- */
  function updateMailtoLinks() {
    var email = SITE.contactEmail;
    if (!email) return;
    document.querySelectorAll("[data-mailto]").forEach(function (a) {
      var type = a.getAttribute("data-mailto");
      a.href = "mailto:" + email + (type === "trial" ? "?subject=" + encodeURIComponent(t("js.trialSubject")) : "");
      if (a.hasAttribute("data-email-text")) a.textContent = email;
    });
  }

  /* ---------- Nächste Prüfung ---------- */
  function formatDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return iso;
    return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "de-DE", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    }).format(d);
  }

  function renderNextExam() {
    var box = document.getElementById("next-exam");
    if (!box) return;
    var ex = SITE.nextExam || {};
    var hasDate = !!ex.date;
    document.getElementById("next-exam-none").hidden = hasDate;
    document.getElementById("next-exam-details").hidden = !hasDate;
    if (!hasDate) return;
    document.getElementById("ne-date").textContent = formatDate(ex.date);
    document.getElementById("ne-time").textContent = ex.time ? ex.time + t("js.timeSuffix") : "";
    document.getElementById("ne-place").textContent = ex.place || "";
    document.getElementById("ne-deadline").textContent = formatDate(ex.deadline);
    var dl = document.getElementById("ne-deadline");
    dl.hidden = !ex.deadline;
    if (dl.previousElementSibling) dl.previousElementSibling.hidden = !ex.deadline;
  }

  /* ---------- Galerie ---------- */
  function renderGallery() {
    var section = document.getElementById("galerie");
    var grid = document.getElementById("gallery-grid");
    var items = Array.isArray(SITE.gallery) ? SITE.gallery : [];
    if (!section || !grid || !items.length) return;
    grid.innerHTML = "";
    items.forEach(function (item) {
      var fig = document.createElement("figure");
      var img = document.createElement("img");
      var caption = (lang === "en" ? item.en : item.de) || item.de || "";
      img.src = item.src;
      img.alt = caption;
      img.loading = "lazy";
      img.decoding = "async";
      fig.appendChild(img);
      if (caption) {
        var fc = document.createElement("figcaption");
        fc.textContent = caption;
        fig.appendChild(fc);
      }
      grid.appendChild(fig);
    });
    section.hidden = false;
  }

  /* ---------- Navigation ---------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- IBAN kopieren ---------- */
  function initCopy() {
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-copy");
        var done = function () {
          var label = btn.innerHTML;
          btn.textContent = t("js.copied");
          btn.classList.add("is-done");
          setTimeout(function () { btn.innerHTML = label; btn.classList.remove("is-done"); }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(done, function () { fallbackCopy(value); done(); });
        } else { fallbackCopy(value); done(); }
      });
    });
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "absolute"; ta.style.left = "-9999px";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignorieren */ }
    document.body.removeChild(ta);
  }

  /* ---------- Prüfungsanmeldung ---------- */
  function initForm() {
    var form = document.getElementById("exam-form");
    if (!form) return;
    var status = document.getElementById("form-status");
    var submit = document.getElementById("form-submit");
    var ex = SITE.nextExam || {};
    var dateField = document.getElementById("f-date");
    if (ex.date && dateField && !dateField.value) dateField.value = ex.date;

    function show(kind, msg) {
      status.hidden = false;
      status.className = "form-status " + kind;
      status.textContent = msg;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.botcheck && form.botcheck.checked) return;
      if (!form.checkValidity()) {
        show("err", t("js.invalid"));
        var firstInvalid = form.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var data = {};
      new FormData(form).forEach(function (v, k) { if (k !== "botcheck") data[k] = v; });
      var subject = t("js.mailSubject") + ": " + (data["Teilnehmer"] || "");

      if (!SITE.web3formsKey) {
        var body = Object.keys(data).map(function (k) { return k + ": " + data[k]; }).join("\n");
        show("info", t("js.mailFallback"));
        location.href = "mailto:" + (SITE.contactEmail || "") + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        return;
      }

      var payload = Object.assign({
        access_key: SITE.web3formsKey,
        subject: subject,
        from_name: "Website TKD Team Ying Sheng",
        Sprache: lang
      }, data);

      submit.disabled = true;
      var oldLabel = submit.innerHTML;
      submit.textContent = t("js.sending");

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.success) { show("ok", t("js.success")); form.reset(); }
          else { show("err", t("js.error")); }
        })
        .catch(function () { show("err", t("js.error")); })
        .finally(function () { submit.disabled = false; submit.innerHTML = oldLabel; });
    });
  }

  /* ---------- Start ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    captureOriginals();
    initNav();
    initCopy();
    initForm();

    document.querySelectorAll(".lang button").forEach(function (b) {
      b.addEventListener("click", function () {
        var next = b.getAttribute("data-lang");
        store("lang", next);
        applyLang(next);
      });
    });

    applyLang(initialLang());
  });
})();
