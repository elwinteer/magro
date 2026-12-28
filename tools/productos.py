"""Arma productos.json con los productos argentinos de Open Food Facts (licencia ODbL)."""
import csv, gzip, json, re, sys, urllib.request
URL = "https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz"
# categorías que permiten reconocer lo que se pesa crudo o cocido
TAGS = re.compile(r'pasta|rice|gnocchi|legume|lentil|bean|pulse|chickpea|polenta|noodle|quinoa|couscous')
# Clase de cada producto según las categorías cargadas en la base. La primera que coincide manda.
def _c(s): return {"en:" + x for x in s.split()}
CLASES = [("neutro", _c("milk-powders powdered-milks condensed-milks sweetened-condensed-milks")), ("yogur", _c("yogurts kefir drinkable-yogurts fermented-milk-drinks")),
 ("neutro", _c("ice-creams-and-sorbets ice-creams frozen-desserts desserts dairy-desserts custards puddings gelatins candies confectioneries chocolates chocolate-candies bonbons chewing-gum gummy-candies bars cereal-bars protein-bars")),
 ("leche", _c("milks plant-based-milk-alternatives plant-milks flavoured-milks")), ("queso", _c("cheeses cream-cheeses cheese-spreads")),
 ("neutro", _c("beverages coffees teas mate herbal-teas instant-beverages soups broths condiments sauces dressings mayonnaises spices seasonings spreads sweet-spreads milk-jams jams honeys pates meat-spreads fats vegetable-oils butters margarines creams vinegars sugars sweeteners flours doughs baking-mixes cooking-helpers baking-powder starches olives pickles hummus dietary-supplements protein-powders bodybuilding-supplements baby-foods pet-food salty-snacks chips-and-fries crisps potato-crisps corn-chips popcorn nuts peanuts nuts-and-their-products seeds dried-fruits instant-noodles")),
 ("mano", _c("pizzas empanadas sandwiches savory-tarts quiches pizzas-pies-and-quiches filled-buns")),
 ("fiambre", _c("hams white-hams cured-hams salami cold-cuts cured-sausages mortadella")),
 ("carne", _c("fishes seafood canned-fishes tunas meats poultries breaded-products chicken-nuggets hamburgers meat-patties sausages meat-analogues meat-alternatives prepared-meats meat-preparations")),
 ("dulce", _c("alfajores sweet-biscuits filled-biscuits chocolate-biscuits cookies cakes pastries viennoiseries wafers sweet-pastries-and-pies")),
 ("cereal", _c("breakfast-cereals mueslis granolas rolled-oats oat-flakes cereal-flakes")), ("pan", _c("breads crackers toasts crispbreads puffed-rice-cakes puffed-cereal-cakes rusks wheat-breads sliced-breads flatbreads")),
 ("dulce", _c("biscuits biscuits-and-cakes")), ("huevo", _c("eggs chicken-eggs")), ("plato", _c("meals prepared-meals legumes frozen-fried-potatoes")),
 ("verdura", _c("vegetables canned-vegetables frozen-vegetables vegetables-based-foods")), ("fruta", _c("fruits fresh-fruits canned-fruits frozen-fruits"))]
def clase(tags):
    t = set(tags.split(","))
    return next((k for k, s in CLASES if t & s), "")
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
        ext = [t, x if any(v is not None for v in x) else None, float(u.group(1).replace(',', '.')) if u else None, clase(r.get('categories_tags') or '')]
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
