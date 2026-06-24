"use strict";
// Run with: node --test tests/test_search.js   (from mydata_erp_v1/)
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadApp } = require("./load_app");

function stripTags(html) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

test("data integrity: every entry has required Greek + English fields", () => {
  const { entries } = loadApp();
  assert.ok(entries.length > 0, "search_index.json produced no entries");
  for (const e of entries) {
    assert.ok(e.message_el && e.message_el.length > 0, `${e.space}:${e.code} missing message_el`);
    assert.ok(e.el_plain && e.el_plain.length > 0, `${e.space}:${e.code} missing el_plain`);
    assert.ok(e.en_plain && e.en_plain.length > 0, `${e.space}:${e.code} missing en_plain`);
    assert.ok(["main", "delivery_note", "esend"].includes(e.space), `${e.space}:${e.code} has unknown space`);
  }
});

test("exact code lookup: every numeric code resolves to itself, scoped and unscoped", () => {
  const { findByCode, entries } = loadApp();
  const numericEntries = entries.filter((e) => e.code !== null);
  assert.ok(numericEntries.length > 0, "no numeric-code entries found to test");

  for (const e of numericEntries) {
    const inItsSpace = findByCode(e.code, e.space);
    assert.ok(
      inItsSpace.some((m) => m.space === e.space && m.code === e.code),
      `code ${e.code} not found via findByCode scoped to its own space ${e.space}`
    );

    const inAll = findByCode(e.code, "all");
    assert.ok(
      inAll.some((m) => m.space === e.space && m.code === e.code),
      `code ${e.code} not found via findByCode with docType=all`
    );
  }
});

test("search(): every numeric code renders its own card in Greek", () => {
  const app = loadApp();
  const numericEntries = app.entries.filter((e) => e.code !== null);

  for (const e of numericEntries) {
    app.search(String(e.code), "all");
    const text = stripTags(app.resultsHtml());
    assert.ok(
      text.includes(String(e.code)),
      `searching code ${e.code} (${e.space}) did not render the code number in results`
    );
    assert.ok(
      text.includes(e.el_plain.slice(0, 20)),
      `searching code ${e.code} (${e.space}) did not render its el_plain explanation`
    );
  }
});

test("search(): every numeric code renders its own card in English", () => {
  const app = loadApp();
  app.setLangRaw("en");
  const numericEntries = app.entries.filter((e) => e.code !== null);

  for (const e of numericEntries) {
    app.search(String(e.code), "all");
    const text = stripTags(app.resultsHtml());
    assert.ok(
      text.includes(String(e.code)),
      `[en] searching code ${e.code} (${e.space}) did not render the code number`
    );
    assert.ok(
      text.includes(e.en_plain.slice(0, 20)),
      `[en] searching code ${e.code} (${e.space}) did not render its en_plain explanation`
    );
  }
});

test("search(): doctype filter scopes correctly, cross-space codes report the right category", () => {
  const app = loadApp();
  const bySpace = { main: [], delivery_note: [], esend: [] };
  for (const e of app.entries) if (e.code !== null) bySpace[e.space].push(e.code);

  // Within its own space, every code must be found.
  for (const space of Object.keys(bySpace)) {
    for (const code of bySpace[space]) {
      app.search(String(code), space);
      const text = stripTags(app.resultsHtml());
      assert.ok(text.includes(String(code)), `code ${code} not found when filtered to its own space ${space}`);
    }
  }

  // A code that exists in one space but is searched under a DIFFERENT space (where it
  // doesn't exist) must say so explicitly, never silently fall through to an unrelated match.
  const otherSpaceTests = [
    { code: bySpace.esend[0], wrongSpace: "main" },
    { code: bySpace.delivery_note[0], wrongSpace: "esend" }
  ];
  for (const { code, wrongSpace } of otherSpaceTests) {
    app.search(String(code), wrongSpace);
    const text = stripTags(app.resultsHtml());
    assert.ok(
      /δεν υπάρχει στην κατηγορία|doesn't exist in the category/.test(text),
      `code ${code} searched under wrong space ${wrongSpace} should report a category mismatch, got: ${text.slice(0, 120)}`
    );
  }
});

test("search(): nonexistent code reports not-found, never a fuzzy match", () => {
  const app = loadApp();
  app.search("999999", "all");
  const text = stripTags(app.resultsHtml());
  assert.ok(/Δεν βρέθηκε κωδικός|Code not found/.test(text));
});

test("vendor phrasing: ambiguous message renders a disambiguation card with all candidate codes", () => {
  const app = loadApp();
  const ambiguous = app.vendorPhrasings.find((p) => p.disambiguation_needed && p.disambiguation_needed !== "None");
  assert.ok(ambiguous, "expected at least one ambiguous vendor phrasing in erp_aliases.json");

  app.search(ambiguous.vendor_text, "all");
  const text = stripTags(app.resultsHtml());
  assert.ok(text.includes(ambiguous.vendor), "ambiguous card missing vendor name");
  for (const code of ambiguous.maps_to_aade_codes.filter((c) => typeof c === "number")) {
    assert.ok(text.includes(String(code)), `ambiguous card missing candidate code ${code}`);
  }
});

test("vendor phrasing: high-confidence message resolves directly to its single code", () => {
  const app = loadApp();
  const direct = app.vendorPhrasings.find((p) => !p.disambiguation_needed || p.disambiguation_needed === "None");
  assert.ok(direct, "expected at least one unambiguous vendor phrasing in erp_aliases.json");

  app.search(direct.vendor_text, "all");
  const text = stripTags(app.resultsHtml());
  const code = direct.maps_to_aade_codes.find((c) => typeof c === "number");
  assert.ok(text.includes(String(code)), `direct-mapped vendor phrasing did not resolve to code ${code}`);
});
