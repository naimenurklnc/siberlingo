import collections
import glob
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "data")
EXISTING_DIR = os.path.join(DATA_DIR, "existing")
EXPANSION_DIR = os.path.join(DATA_DIR, "expansions")
META_PATH = os.path.join(DATA_DIR, "units_meta.json")
OUT_JSON = os.path.join(DATA_DIR, "terms.json")
OUT_JS = os.path.join(DATA_DIR, "terms.js")


def norm_key(term: str) -> str:
    return re.sub(r"\s+", " ", term.strip().lower())


def load_all():
    with open(META_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)
    valid_units = {m["id"] for m in meta}

    raw_items = []
    for folder in (EXISTING_DIR, EXPANSION_DIR):
        if not os.path.isdir(folder):
            continue
        for path in sorted(glob.glob(os.path.join(folder, "*.json"))):
            with open(path, "r", encoding="utf-8") as f:
                arr = json.load(f)
            for item in arr:
                item["_file"] = os.path.basename(path)
                raw_items.append(item)

    seen = set()
    unique = []
    dups = []
    bad = []

    for item in raw_items:
        term = str(item.get("term", "")).strip()
        tr = str(item.get("tr", "")).strip()
        desc = str(item.get("desc", "")).strip()
        unit = str(item.get("unit", "")).strip()
        level = int(item.get("level", 1))
        source = str(item.get("source", "SiberLingo")).strip()

        if not term or not tr or not desc or unit not in valid_units:
            bad.append((item.get("_file"), term, unit))
            continue

        key = norm_key(term)
        if key in seen:
            dups.append((item.get("_file"), term))
            continue

        seen.add(key)
        unique.append({
            "term": term,
            "tr": tr,
            "desc": desc,
            "unit": unit,
            "level": max(1, min(3, level)),
            "source": source,
        })

    # Assign stable IDs per unit
    unit_order = {m["id"]: m["order"] for m in meta}
    unique.sort(key=lambda x: (unit_order[x["unit"]], x["level"], x["term"].lower()))

    per_unit_idx = collections.Counter()
    for item in unique:
        u = item["unit"]
        per_unit_idx[u] += 1
        item["id"] = f"{u}-{per_unit_idx[u]:03d}"

    counts = collections.Counter(x["unit"] for x in unique)

    print(f"Raw items loaded : {len(raw_items)}")
    print(f"Unique valid     : {len(unique)}")
    print(f"Duplicates skipped: {len(dups)}")
    if bad:
        print(f"Invalid entries  : {len(bad)} -> {bad[:5]}")
    print("-" * 66)
    total_target = 0
    total_need = 0
    for m in meta:
        uid = m["id"]
        cur = counts[uid]
        tgt = m["targetCount"]
        need = max(0, tgt - cur)
        total_target += tgt
        total_need += need
        print(f"{m['order']:2d}. {uid:24s} cur={cur:3d}  target={tgt:3d}  need={need:3d}")
    print("-" * 66)
    print(f"TOTAL                        cur={len(unique):3d}  target={total_target:3d}  need={max(0, total_target - len(unique)):3d}")

    payload = {
        "version": "1.0",
        "totalTerms": len(unique),
        "units": meta,
        "terms": unique,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("window.SIBERLINGO_DATA = ")
        json.dump(payload, f, ensure_ascii=False)
        f.write(";\n")


if __name__ == "__main__":
    load_all()
