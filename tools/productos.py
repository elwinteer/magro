"""Arma productos.json con los productos argentinos de Open Food Facts (licencia ODbL)."""
import csv, gzip, json, re, sys, urllib.request
URL = "https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz"
# categorías que permiten reconocer lo que se pesa crudo o cocido
TAGS = re.compile(r'pasta|rice|gnocchi|legume|lentil|bean|pulse|chickpea|polenta|noodle|quinoa|couscous')
UNI = re.compile(r'(\d+(?:[.,]\d+)?)\s*(?:unidad|galletit|u\b|un\b|rebanad|feta|bombon|bombón|alfajor|barrita|tostad|rodaja|caramelo|bizcoch)')
csv.field_size_limit(10**8)

def num(v):
    try: x = float(v)
    except (TypeError, ValueError): return None
    return x if 0 <= x < 1e5 else None

def leer(f):
    out = {}
    for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
        code = (r.get("code") or "").strip()
        if not code.isdigit(): continue
        if "en:argentina" not in (r.get("countries_tags") or "").split(",") and not (len(code) == 13 and code.startswith("779")): continue
        n = " ".join((r.get("product_name") or "").split())
        if not n: continue
        k, p, c, g = (num(r.get(x + "_100g")) for x in ("energy-kcal", "proteins", "carbohydrates", "fat"))
        if k is None:
            e = num(r.get("energy_100g")); k = e / 4.184 if e is not None else None
        if None in (k, p, c, g) or k > 905 or p + c + g > 105: continue
        # descarta fichas mal cargadas: las calorías no coinciden con los macronutrientes
        est = 4 * p + 4 * c + 9 * g
        if est > k * 1.35 + 40 or k > est * 1.35 + 60: continue
        m = (r.get("brands") or "").split(",")[0].strip()
        if m and m.lower() not in n.lower(): n += " · " + m
        s = num(r.get("serving_quantity")) or 0
        out[code] = [code, n[:90], round(s, 1) if 1 <= s <= 1000 else 0, round(k), round(p, 1), round(c, 1), round(g, 1)]
        t = ' '.join(x for x in (r.get('categories_tags') or '').split(',') if TAGS.search(x))
        # fibra, azúcares (g) y sodio (mg) por 100 g, y unidades por porción cuando se informan
        x = [num(r.get(a + '_100g')) for a in ('fiber', 'sugars', 'sodium')]
        x = [None if x[0] is None or x[0] > 100 else round(x[0], 1), None if x[1] is None or x[1] > c + 1 else round(x[1], 1), None if x[2] is None or x[2] > 40 else round(x[2] * 1000)]
        u = UNI.search((r.get('serving_size') or '').lower())
        ext = [t, x if any(v is not None for v in x) else None, float(u.group(1).replace(',', '.')) if u else None]
        while ext and not ext[-1]: ext.pop()
        out[code] += ext
    return sorted(out.values(), key=lambda x: x[1].lower())

if __name__ == "__main__":
    src = sys.argv[2] if len(sys.argv) > 2 else URL
    raw = open(src, "rb") if not src.startswith("http") else urllib.request.urlopen(urllib.request.Request(src, headers={"User-Agent": "Magro/1.0 (app personal)"}), timeout=120)
    with raw, gzip.open(raw, "rt", encoding="utf-8", errors="replace", newline="\n") as f: a = leer(f)
    print(len(a), "productos")
    if not a: sys.exit("Sin productos: se conserva la lista anterior")
    json.dump(a, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
