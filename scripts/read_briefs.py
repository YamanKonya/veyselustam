"""Lists the products saved from the admin template with "Claude düzenlesin".

Reads the public products collection (no login, read only) and prints each waiting
product's id, form fields and the owners' facts (`brief`) as JSON. Claude writes the
polished text for them into src/data/polishedTexts.ts (see the urun-ekle skill).

Run: python -P scripts/read_briefs.py [--all]   (--all: also products already done)
"""
import json
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def project_id():
    for name in (".env.local", ".env.local.example"):
        p = ROOT / name
        if p.exists():
            m = re.search(r"^NEXT_PUBLIC_FIREBASE_PROJECT_ID=(.+)$", p.read_text(encoding="utf-8"), re.M)
            if m and m.group(1).strip():
                return m.group(1).strip().strip('"')
    sys.exit("NEXT_PUBLIC_FIREBASE_PROJECT_ID not found in .env.local")


def plain(v):
    """Firestore REST value -> plain Python value"""
    if "mapValue" in v:
        return {k: plain(x) for k, x in v["mapValue"].get("fields", {}).items()}
    if "arrayValue" in v:
        return [plain(x) for x in v["arrayValue"].get("values", [])]
    for k in ("stringValue", "booleanValue", "timestampValue"):
        if k in v:
            return v[k]
    if "integerValue" in v:
        return int(v["integerValue"])
    if "doubleValue" in v:
        return v["doubleValue"]
    return None


def main():
    show_all = "--all" in sys.argv
    base = f"https://firestore.googleapis.com/v1/projects/{project_id()}/databases/(default)/documents/products"
    token, out = "", []
    while True:
        url = base + "?pageSize=300" + (f"&pageToken={token}" if token else "")
        with urllib.request.urlopen(url, timeout=30) as r:
            data = json.load(r)
        for d in data.get("documents", []):
            f = {k: plain(v) for k, v in d.get("fields", {}).items()}
            if not (f.get("needsPolish") or (show_all and f.get("brief"))):
                continue
            out.append({
                "id": d["name"].rsplit("/", 1)[-1],
                "needsPolish": bool(f.get("needsPolish")),
                "textVersion": f.get("textVersion", 0),
                "title": f.get("title"),
                "description": f.get("description"),
                "category": f.get("category"),
                "menus": f.get("menus"),
                "submenus": f.get("submenus"),
                "price": f.get("price"),
                "memberPrice": f.get("memberPrice"),
                "originalPrice": f.get("originalPrice"),
                "stock": f.get("stock"),
                "stockGroup": f.get("stockGroup"),
                "ringSize": f.get("ringSize"),
                "images": f.get("images"),
                "brief": f.get("brief"),
            })
        token = data.get("nextPageToken")
        if not token:
            break
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False, indent=2))
    print(f"\n{len(out)} ürün", file=sys.stderr)


if __name__ == "__main__":
    main()
