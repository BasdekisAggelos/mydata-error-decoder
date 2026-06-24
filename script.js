(function () {
  "use strict";

  var entries = [];
  var vendorPhrasings = [];
  var entryByCode = {}; // "main:203" / "delivery_note:800"
  var LANG = "el";
  var lastQuery = "";

  var UI = {
    el: {
      title: "Τι σημαίνει αυτό το σφάλμα myDATA;",
      subtitle: "Επικολλήστε τον κωδικό ή το μήνυμα σφάλματος — εξήγηση σε απλά ελληνικά",
      badge: "βάσει ΑΑΔΕ v2.0.1 · Μάρτιος 2026",
      doctypeLabel: "Τύπος εγγράφου:",
      doctypeOptions: { all: "Όλα", main: "Τιμολόγιο / Παραστατικό Εσόδων", delivery_note: "Δελτίο Αποστολής", esend: "Απόδειξη Λιανικής" },
      placeholder: "π.χ. 203 ή «Ο ΑΦΜ δεν ανήκει σε ενεργή εταιρεία» ή ένα μήνυμα από το λογισμικό σας...",
      searchBtn: "🔍 Εξήγησέ το",
      hint: "Δεν αποθηκεύουμε προσωπικά δεδομένα — όλη η αναζήτηση γίνεται τοπικά στον browser σας.",
      footer: "myDATA error decoder — δεδομένα βάσει επίσημης τεκμηρίωσης ΑΑΔΕ v2.0.1 (Μάρτιος 2026). Δεν αποτελεί επίσημη πηγή της ΑΑΔΕ.",
      credit: "Φτιάχτηκε από τον Aggelos Basdekis, με τη βοήθεια AI search.",
      officialLabel: "Επίσημο κείμενο ΑΑΔΕ:",
      vendorSays: "Το λογισμικό λέει:",
      noCode: "χωρίς κωδικό",
      codeLabel: "Κωδικός",
      spaceMain: "Κύριο API (τιμολόγια)",
      spaceDeliveryNote: "Ψηφιακή Διακίνηση",
      spaceEsend: "ΦΗΜ → ESEND",
      ambiguousSuffix: "— δεν είναι μονοσήμαντο",
      emptyStart: "Γράψτε κάτι για να ξεκινήσει η αναζήτηση.",
      wrongCategoryPrefix: "Ο κωδικός",
      wrongCategorySuffix: "δεν υπάρχει στην κατηγορία που επιλέξατε — βρέθηκε σε άλλη κατηγορία:",
      notFoundCodePrefix: "Δεν βρέθηκε κωδικός",
      noTokenMatch: "Δεν βρέθηκε αντιστοιχία — δοκιμάστε τον κωδικό ή λέξεις από το μήνυμα.",
      noMatch: "Δεν βρέθηκε αντιστοιχία. Δοκιμάστε τον αριθμό κωδικού ή πιο συγκεκριμένες λέξεις από το μήνυμα σφάλματος.",
      loadError: "Σφάλμα φόρτωσης δεδομένων:",
      helpBtn: "Βοήθεια",
      helpTitle: "Πώς το χρησιμοποιείτε",
      helpSteps: [
        "Στο πρόγραμμά σας, επιλέξτε το μήνυμα σφάλματος με το ποντίκι και πατήστε <kbd>Ctrl+C</kbd> (ή δεξί κλικ → Αντιγραφή).",
        "Κάντε κλικ μέσα στο πλαίσιο πιο κάτω και πατήστε <kbd>Ctrl+V</kbd> (ή δεξί κλικ → Επικόλληση) για να το επικολλήσετε.",
        "Πατήστε <kbd>Enter</kbd> ή το κουμπί «Εξήγησέ το».",
        "Για να αντιγράψετε την εξήγηση (π.χ. να τη στείλετε σε πελάτη), επιλέξτε το κείμενό της και πατήστε <kbd>Ctrl+C</kbd>."
      ]
    },
    en: {
      title: "What does this myDATA error mean?",
      subtitle: "Paste the code or error message — explained in plain language",
      badge: "based on AADE v2.0.1 · March 2026",
      doctypeLabel: "Document type:",
      doctypeOptions: { all: "All", main: "Invoice / Income Document", delivery_note: "Delivery Note", esend: "Retail Receipt" },
      placeholder: "e.g. 203 or \"VAT number does not belong to an active company\" or a message from your software...",
      searchBtn: "🔍 Explain it",
      hint: "We don't store personal data — all search happens locally in your browser.",
      footer: "myDATA error decoder — data based on official AADE documentation v2.0.1 (March 2026). Not an official AADE source.",
      credit: "Made by Aggelos Basdekis, with the help of AI search.",
      officialLabel: "Official AADE text:",
      vendorSays: "The software says:",
      noCode: "no code",
      codeLabel: "Code",
      spaceMain: "Main API (invoices)",
      spaceDeliveryNote: "Digital Delivery Note",
      spaceEsend: "ΦΗΜ → ESEND",
      ambiguousSuffix: "— not unambiguous",
      emptyStart: "Type something to start searching.",
      wrongCategoryPrefix: "Code",
      wrongCategorySuffix: "doesn't exist in the category you selected — found in another category:",
      notFoundCodePrefix: "Code not found:",
      noTokenMatch: "No match found — try the code number or words from the message.",
      noMatch: "No match found. Try the code number or more specific words from the error message.",
      loadError: "Error loading data:",
      helpBtn: "Help",
      helpTitle: "How to use this",
      helpSteps: [
        "In your software, select the error message with your mouse and press <kbd>Ctrl+C</kbd> (or right-click → Copy).",
        "Click inside the box below and press <kbd>Ctrl+V</kbd> (or right-click → Paste) to paste it in.",
        "Press <kbd>Enter</kbd> or the \"Explain it\" button.",
        "To copy the explanation (e.g. to send to a client), select its text and press <kbd>Ctrl+C</kbd>."
      ]
    }
  };

  function t(key) { return UI[LANG][key]; }

  function normalize(s) {
    // lowercase + strip Greek tonos/diacritics + collapse punctuation, so
    // accent/case differences in pasted text don't break matching.
    return (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  var STOPWORDS = new Set([
    "δεν", "για", "του", "τον", "την", "και", "στο", "στον", "στην", "στους",
    "στις", "με", "που", "είναι", "από", "αυτό", "αυτόν", "αυτή", "αυτής",
    "έχει", "έχετε", "πρέπει", "μια", "ένα", "ένας", "πως", "τις", "τους",
    "the", "for", "and", "this", "that", "with", "error", "please", "your",
    "does", "not", "from", "have", "has", "you", "are", "was", "were"
  ]);

  function tokenize(s) {
    return normalize(s).split(" ").filter(function (w) {
      return w.length > 2 && !STOPWORDS.has(w);
    });
  }

  function scoreText(queryTokens, text) {
    var tokens = tokenize(text);
    if (tokens.length === 0) return 0;
    var set = new Set(tokens);
    var hits = 0;
    queryTokens.forEach(function (qt) { if (set.has(qt)) hits++; });
    return hits / Math.max(queryTokens.length, 1);
  }

  function findByCode(codeNum, docType) {
    return entries.filter(function (e) {
      if (String(e.code) !== String(codeNum)) return false;
      return !docType || docType === "all" || e.space === docType;
    });
  }

  function render(html) {
    document.getElementById("results").innerHTML = html;
  }

  function escapeHtml(s) {
    return (s || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function officialMessage(e) { return LANG === "en" && e.message_en ? e.message_en : e.message_el; }
  function plainExplanation(e) { return LANG === "en" && e.en_plain ? e.en_plain : e.el_plain; }
  function disambiguationText(p) {
    return LANG === "en" && p.disambiguation_needed_en ? p.disambiguation_needed_en : p.disambiguation_needed;
  }

  function spaceLabel(space) {
    if (space === "delivery_note") return t("spaceDeliveryNote");
    if (space === "esend") return t("spaceEsend");
    return t("spaceMain");
  }

  function cardHtml(e) {
    return (
      '<div class="card">' +
      '<span class="code">' + (e.code === null ? t("noCode") : t("codeLabel") + " " + e.code) + "</span>" +
      '<span class="space-tag">' + spaceLabel(e.space) + "</span>" +
      '<div class="official">' + t("officialLabel") + " «" + escapeHtml(officialMessage(e)) + "»</div>" +
      '<div class="plain">' + escapeHtml(plainExplanation(e)) + "</div>" +
      "</div>"
    );
  }

  function ambiguousCardHtml(p) {
    var candidates = p.maps_to_aade_codes
      .filter(function (c) { return typeof c === "number"; })
      .map(function (c) {
        var match = findByCode(c)[0];
        return (
          '<div style="margin:8px 0 0;">' +
          '<span class="code">' + t("codeLabel") + " " + c + "</span>" +
          (match ? '<div class="plain">' + escapeHtml(plainExplanation(match)) + "</div>" : "") +
          "</div>"
        );
      })
      .join("");
    return (
      '<div class="card ambiguous">' +
      "<h3>" + escapeHtml(p.vendor) + " " + t("ambiguousSuffix") + "</h3>" +
      '<div class="official">' + t("vendorSays") + " «" + escapeHtml(p.vendor_text) + "»</div>" +
      "<div>" + escapeHtml(disambiguationText(p)) + "</div>" +
      candidates +
      "</div>"
    );
  }

  function search(query, docType) {
    docType = docType || "all";
    lastQuery = query || "";

    var trimmed = (query || "").trim();
    if (!trimmed) {
      render('<p class="empty">' + t("emptyStart") + "</p>");
      return;
    }

    // 1) exact numeric code lookup takes priority — never fuzzy-match a bare number,
    // it'll coincidentally hit unrelated entries (e.g. example amounts like "100€" in el_plain).
    if (/^\d+$/.test(trimmed)) {
      var byCode = findByCode(trimmed, docType);
      if (byCode.length) {
        render(byCode.map(cardHtml).join(""));
        return;
      }
      var elsewhere = findByCode(trimmed, "all");
      if (elsewhere.length) {
        render(
          '<p class="empty">' + t("wrongCategoryPrefix") + " " + escapeHtml(trimmed) + " " +
          t("wrongCategorySuffix") + "</p>" + elsewhere.map(cardHtml).join("")
        );
      } else {
        render('<p class="empty">' + t("notFoundCodePrefix") + " " + escapeHtml(trimmed) + ".</p>");
      }
      return;
    }

    var queryTokens = tokenize(trimmed);
    if (queryTokens.length === 0) {
      render('<p class="empty">' + t("noTokenMatch") + "</p>");
      return;
    }

    // 2) vendor phrasing match — ambiguous ones get a disambiguation card.
    // Vendor phrasings only map to the main invoice codespace today, so they're
    // irrelevant when the user has explicitly picked delivery notes or ESEND.
    var vendorHits = (docType === "delivery_note" || docType === "esend") ? [] : vendorPhrasings
      .map(function (p) { return { p: p, score: scoreText(queryTokens, p.vendor_text) }; })
      .filter(function (r) { return r.score > 0.3; })
      .sort(function (a, b) { return b.score - a.score; });

    // 3) code text match (message_el / message_en / el_plain / en_plain)
    var codeHits = entries
      .filter(function (e) { return docType === "all" || e.space === docType; })
      .map(function (e) {
        var score = Math.max(
          scoreText(queryTokens, e.message_el),
          scoreText(queryTokens, e.message_en),
          scoreText(queryTokens, e.el_plain) * 0.6,
          scoreText(queryTokens, e.en_plain) * 0.6
        );
        return { e: e, score: score };
      })
      .filter(function (r) { return r.score > 0.3; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 5);

    var html = "";
    var shown = new Set();
    vendorHits.slice(0, 2).forEach(function (r) {
      r.p.maps_to_aade_codes
        .filter(function (c) { return typeof c === "number"; })
        .forEach(function (c) { shown.add("main:" + c); });
      if (r.p.disambiguation_needed && r.p.disambiguation_needed !== "None") {
        html += ambiguousCardHtml(r.p);
      } else {
        r.p.maps_to_aade_codes
          .filter(function (c) { return typeof c === "number"; })
          .forEach(function (c) {
            var match = findByCode(c)[0];
            if (match) html += cardHtml(match);
          });
      }
    });
    codeHits.forEach(function (r) {
      var key = r.e.space + ":" + r.e.code;
      if (shown.has(key)) return;
      shown.add(key);
      html += cardHtml(r.e);
    });

    if (!html) {
      html = '<p class="empty">' + t("noMatch") + "</p>";
    }
    render(html);
  }

  function applyStaticUi() {
    document.getElementById("t-title").textContent = t("title");
    document.getElementById("t-subtitle").textContent = t("subtitle");
    document.getElementById("t-badge").textContent = t("badge");
    document.getElementById("t-doctype-label").textContent = t("doctypeLabel");
    document.getElementById("t-hint").textContent = t("hint");
    document.getElementById("t-footer").textContent = t("footer");
    document.getElementById("t-credit").textContent = t("credit");
    document.getElementById("searchBtn").textContent = t("searchBtn");
    document.getElementById("query").placeholder = t("placeholder");
    document.title = t("title");
    document.documentElement.lang = LANG;

    var opts = t("doctypeOptions");
    var select = document.getElementById("docType");
    Array.prototype.forEach.call(select.options, function (opt) {
      if (opts[opt.value]) opt.textContent = opts[opt.value];
    });

    document.getElementById("t-help-btn").textContent = t("helpBtn");
    document.getElementById("t-help-title").textContent = t("helpTitle");
    document.getElementById("t-help-steps").innerHTML = t("helpSteps")
      .map(function (step) { return "<li>" + step + "</li>"; })
      .join("");
  }

  function setLang(lang) {
    LANG = lang;
    document.getElementById("langEl").classList.toggle("active", lang === "el");
    document.getElementById("langEn").classList.toggle("active", lang === "en");
    applyStaticUi();
    if (lastQuery.trim()) search(lastQuery, document.getElementById("docType").value);
  }

  function init(data) {
    entries = data.entries;
    vendorPhrasings = data.vendor_phrasings;
    entries.forEach(function (e) { entryByCode[e.space + ":" + e.code] = e; });

    function currentDocType() { return document.getElementById("docType").value; }
    function runSearch() { search(document.getElementById("query").value, currentDocType()); }

    document.getElementById("searchBtn").addEventListener("click", runSearch);
    document.getElementById("query").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && !ev.shiftKey) {
        ev.preventDefault();
        runSearch();
      }
    });
    document.getElementById("docType").addEventListener("change", function () {
      if (document.getElementById("query").value.trim()) runSearch();
    });
    document.getElementById("langEl").addEventListener("click", function () { setLang("el"); });
    document.getElementById("langEn").addEventListener("click", function () { setLang("en"); });
    document.getElementById("helpBtn").addEventListener("click", function () {
      document.getElementById("helpPanel").classList.toggle("open");
    });

    applyStaticUi();
  }

  fetch("data/search_index.json")
    .then(function (r) { return r.json(); })
    .then(init)
    .catch(function (err) {
      render('<p class="empty">' + t("loadError") + " " + escapeHtml(String(err)) + "</p>");
    });
})();
