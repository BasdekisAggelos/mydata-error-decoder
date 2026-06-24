# myDATA Error Decoder

A free, static tool that explains AADE (Greek tax authority) myDATA error codes in
plain Greek or English — paste a code or an error message from your accounting
software, get a practical explanation of what it means and what to check.

**Live:** _(GitHub Pages URL goes here once enabled)_

## What it covers

- **Main myDATA API** (invoices/income documents) — error codes 100-409
- **Digital Delivery Notes** (Ψηφιακή Διακίνηση Αγαθών) — its own separate codespace
- **ESEND** (the certified cash-register/ΦΗΜ transmission system for retail receipts) —
  its own much smaller codespace (Απόφαση Α.1024/2020)

Each code has a hand-written, practical explanation in both Greek and English (not a
machine translation of AADE's official wording) — what the rule actually means and what
to fix. A handful of known ERP vendor error phrasings are also cross-referenced to the
underlying AADE code, with disambiguation when one vendor message could mean more than
one thing.

## Running it locally

No build step, no dependencies — it's vanilla HTML/JS reading static JSON.

```bash
python3 -m http.server
# open http://localhost:8000
```

If you edit anything under `data/`, regenerate the merged search index before testing:

```bash
python3 build_index.py
```

## Tests

```bash
node --test tests/test_search.js
```

Exercises the real `script.js` against every known error code across all three
codespaces (exact lookup, doctype filtering, Greek/English rendering) plus the vendor
disambiguation cases.

## Sources

- AADE myDATA REST API Documentation v2.0.1 (March 2026, official)
- AADE Digital Delivery Note REST API Documentation v2.0.1 (March 2026, official)
- ΑΑΔΕ Απόφαση Α.1024/2020 (ESEND communication protocol error table)

This is an independent, unofficial tool — not affiliated with or endorsed by AADE.
