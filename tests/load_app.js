"use strict";
// Loads script.js (the real production code, unmodified) into a minimal DOM stub and
// exposes its internal functions for testing, without changing script.js itself.
const fs = require("fs");
const path = require("path");

function makeElement() {
  let html = "";
  return {
    set innerHTML(v) { html = v; },
    get innerHTML() { return html; },
    textContent: "",
    value: "",
    placeholder: "",
    classList: { toggle() {}, contains() { return false; } },
    addEventListener() {},
    options: [
      { value: "all", textContent: "" },
      { value: "main", textContent: "" },
      { value: "delivery_note", textContent: "" },
      { value: "esend", textContent: "" }
    ]
  };
}

function loadApp() {
  const elements = {};
  global.document = {
    title: "",
    documentElement: { lang: "" },
    getElementById(id) {
      if (!elements[id]) elements[id] = makeElement();
      return elements[id];
    }
  };

  const scriptPath = path.join(__dirname, "..", "script.js");
  let code = fs.readFileSync(scriptPath, "utf8");
  const fetchIdx = code.indexOf('  fetch("data/search_index.json")');
  if (fetchIdx === -1) throw new Error("Could not find fetch bootstrap in script.js — file structure changed");
  code = code.slice(0, fetchIdx) +
    "global.__init = init; global.__search = search; global.__findByCode = findByCode; " +
    "global.__setLangRaw = function(l) { LANG = l; }; global.__getEntries = function() { return entries; }; " +
    "global.__getVendorPhrasings = function() { return vendorPhrasings; };\n})();";
  eval(code);

  const dataPath = path.join(__dirname, "..", "data", "search_index.json");
  const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  global.__init(data);

  return {
    search: global.__search,
    findByCode: global.__findByCode,
    setLangRaw: global.__setLangRaw,
    entries: global.__getEntries(),
    vendorPhrasings: global.__getVendorPhrasings(),
    resultsHtml() { return elements.results ? elements.results.innerHTML : ""; }
  };
}

module.exports = { loadApp };
