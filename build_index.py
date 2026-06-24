"""Merge data/*.json into data/search_index.json for the static page.
Run after any data file edit: python3 build_index.py
"""
import json
from pathlib import Path

DATA = Path(__file__).parent / "data"


def load(name):
    return json.load(open(DATA / name, encoding="utf-8"))


def codes_from(doc, space):
    out = []
    for v in doc.get("technical_errors", []) + doc.get("operational_errors", []):
        out.append({
            "space": space,
            "code": v.get("code"),
            "message_el": v["message_el"],
            "message_en": v.get("message_en", ""),
            "el_plain": v["el_plain"],
            "en_plain": v.get("en_plain", ""),
        })
    return out


def main():
    entries = []
    entries += codes_from(load("aade_error_codes.json"), "main")
    entries += codes_from(load("delivery_note_error_codes.json"), "delivery_note")
    entries += codes_from(load("esend_error_codes.json"), "esend")

    aliases = load("erp_aliases.json")
    vendor_phrasings = []
    for p in aliases.get("phrasings", []):
        vendor_phrasings.append({
            "vendor": p["vendor"],
            "vendor_text": p["vendor_text"],
            "maps_to_aade_codes": p["maps_to_aade_codes"],
            "disambiguation_needed": p.get("disambiguation_needed", "None"),
            "disambiguation_needed_en": p.get("disambiguation_needed_en", "None"),
            "confidence": p.get("confidence", ""),
        })

    index = {"entries": entries, "vendor_phrasings": vendor_phrasings}
    out_path = DATA / "search_index.json"
    out_path.write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Wrote {out_path} — {len(entries)} codes, {len(vendor_phrasings)} vendor phrasings")


if __name__ == "__main__":
    main()
