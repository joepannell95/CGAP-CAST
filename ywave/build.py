"""Build the Dec 2026 batch: rows, images, Shopify CSVs, Amazon flat files.
python3 build.py plan            -> rows.jsonl (all signs, SKU CGAP-Y######-812)
python3 build.py render A B      -> render rows A..B-1 to img/
python3 build.py files A B N     -> Shopify CSV + Amazon xlsm for rows A..B-1, named part N
"""
import sys, json, re, random, itertools, os, csv
sys.path.insert(0, "/home/claude/cgap/gen")
from vocab import THEMES
G = "/home/claude/cgap/gen"
REPO = os.environ.get("IMGREPO", "CGAP-SIGNS-V2D")
SUB = "img3"
FLAG = re.compile(r"\b(bóveda|lavador|tienda náutica|cannabis|hemp|marijuana|thc|cbd|cultivation|grow room|dispensary|extraction|bud trim|decorticator|kratom|psilocybin|ozone|o3|diesel fuel tank|diesel storage|brake washer|lithium|battery plant|battery module|battery pack|battery cell|non-refundable|free shipping|money back|best seller|return policy|buy one get one|shipping|jacuzzi|unistrut|dumpster|tms|bush hog|gibs|carabiner|returnable|osha compliant|ada compliant|premium|extra-thick)\b", re.I)
SMALL = {"OR", "AND", "TO", "OF", "THE", "IN", "AT", "ON", "FOR", "A", "BY"}
KEEPUP = {"CNC", "EV", "DC", "FDC", "AED", "PPE", "SDS", "HVAC", "UPS", "IT", "RV", "UV", "AM", "PM", "MPH", "3D", "AG"}
def tc(s):
    out = []
    for i, w in enumerate(s.split()):
        if w in KEEPUP or re.match(r"^\d", w): out.append(w)
        elif i and w in SMALL: out.append(w.lower())
        else: out.append("-".join(p.capitalize() for p in w.split("-")))
    return " ".join(out)

def plan():
    rows = []
    for th, t in THEMES.items():
        for sub in t["subjects"]:
            name, buyer = sub.split("|")
            subj = name + (" AREA" if t.get("area") else "")
            for hdr, msgs in t["msgs"].items():
                combos = list(itertools.combinations(msgs, 2))
                if th in ("fire", "ev", "utility", "chemical", "yard"):
                    combos += [(m,) for m in msgs]
                for c in combos:
                    rows.append(dict(theme=th, header=hdr, subject=subj, buyer=buyer, msgs=list(c)))
    random.Random(1203).shuffle(rows)
    seen = set(); out = []
    for r in rows:
        key = (r["header"], r["subject"], frozenset(r["msgs"]))
        if key in seen: continue
        seen.add(key); out.append(r)
    with open(f"{G}/rows.jsonl", "w") as f:
        for i, r in enumerate(out, 1):
            r["sku"] = f"CGAP-Y{i:06d}-812"
            f.write(json.dumps(r) + "\n")
    print(len(out), "rows")

def load(a, b):
    with open(f"{G}/rows.jsonl") as f:
        for i, l in enumerate(f):
            if a <= i < b: yield json.loads(l)

def render_rng(a, b):
    from render import render
    from multiprocessing import Pool
    os.makedirs(f"{G}/img", exist_ok=True)
    jobs = [(r["header"], [r["subject"]] + r["msgs"], f"{G}/img/{r['sku'].lower()}.png") for r in load(a, b)]
    jobs = [j for j in jobs if not os.path.exists(j[2])]
    with Pool(os.cpu_count()) as p: p.starmap(render, jobs, chunksize=50)
    print("rendered", len(jobs))

def words_ok(t):
    c = {}
    for w in re.findall(r"[a-z0-9]+", t.lower()):
        if w in ("for", "and", "or", "the", "a", "to", "of", "in", "by"): continue
        c[w] = c.get(w, 0) + 1
    return max(c.values()) <= 2

def content(r):
    H = r["header"]; subj = tc(r["subject"]); m = [tc(x) for x in r["msgs"]]; buyer = r["buyer"]
    reads = " / ".join([r["subject"]] + r["msgs"])
    t = f"{H} {subj} Sign, {', '.join(m)}, for {buyer}, 8x12 Heavy-Gauge Rust-Resistant Aluminum Sign by CGAP Safety"
    if len(t) > 200 or not words_ok(t):
        t = f"{H} {subj} Sign, {m[0]}, for {buyer}, 8x12 Heavy-Gauge Rust-Resistant Aluminum Sign by CGAP Safety"
    if len(t) > 200 or not words_ok(t):
        t = f"{H} {subj} Sign, {m[0]}, 8x12 Heavy-Gauge Aluminum by CGAP Safety"
    if not words_ok(t) or len(t) > 200 or FLAG.search(t + " " + reads): return None
    handle = re.sub(r"[^a-z0-9]+", "-", f"{H} {r['subject']} {' '.join(r['msgs'])} sign {r['sku']}".lower()).strip("-")[:250]
    bl = buyer.lower()
    bullets = [
        f"{m[0].upper()}: Reads {reads}, so everyone near the {subj.lower()} gets the same rule at a glance.",
        f"MADE FOR {buyer.upper()}: Posts at the {subj.lower()} where people work, walk or wait, and backs up your own training and rules.",
        "HEAVY-GAUGE ALUMINUM: Rigid 8x12 inch aluminum with a rust-resistant, UV-resistant printed finish for indoor and outdoor use.",
        "READY TO MOUNT: Four pre-drilled corner holes for screws, rivets, bolts or zip ties on walls, doors, fences, posts and machine guards.",
        f"EASY TO READ, MADE IN USA: Bold {H} header and plain block lettering that reads from a distance. Made by CGAP Safety in Amory, Mississippi.",
    ]
    desc = (f"{H} {subj} sign from CGAP Safety. It reads {reads}. Made for {bl} and anyone who needs a clear, lasting sign at the {subj.lower()}. "
            "8x12 inch Heavy-Gauge Aluminum with a rust-resistant, UV-resistant print and four pre-drilled holes. Made in the USA.")
    kw = re.sub(r"[^a-z0-9 ]", " ", f"{r['subject']} {' '.join(r['msgs'])} {H} sign {bl} 8x12 aluminum metal safety sign".lower())
    kw = " ".join(dict.fromkeys(kw.split()))[:240]
    return dict(title=t, handle=handle, bullets=bullets, desc=desc, kw=kw, reads=reads, subj=subj, m=m)

SHOP_H = ['Handle', 'Title', 'Body (HTML)', 'Vendor', 'Product Category', 'Type', 'Tags', 'Published', 'Option1 Name', 'Option1 Value', 'Variant SKU', 'Variant Grams', 'Variant Inventory Tracker', 'Variant Inventory Policy', 'Variant Fulfillment Service', 'Variant Price', 'Variant Compare At Price', 'Variant Requires Shipping', 'Variant Taxable', 'Image Src', 'Image Position', 'Image Alt Text', 'Gift Card', 'SEO Title', 'SEO Description', 'Variant Image', 'Variant Weight Unit', 'Status']
SPEC = "https://raw.githubusercontent.com/joepannell95/CGAP-CAST/d8afa8b/mega/mega-spec2.jpg"
def files(a, b, part):
    import openpyxl, html
    os.makedirs(f"{G}/out", exist_ok=True)
    rows = [(r, content(r)) for r in load(a, b)]
    rows = [(r, c) for r, c in rows if c and os.path.exists(f"{G}/img/{r['sku'].lower()}.png")]
    img = lambda r: f"https://raw.githubusercontent.com/joepannell95/{REPO}/main/{SUB}/{r['sku'].lower()}.png"
    with open(f"{G}/out/Y_Shopify_{part:02d}.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=SHOP_H); w.writeheader()
        for r, c in rows:
            e = html.escape
            body = (f"<p>{e(c['m'][0])}. This {r['header']} sign from CGAP Safety reads: <strong>{e(c['reads'])}</strong>. Made for {e(r['buyer'].lower())}.</p>"
                    "<ul>" + "".join(f"<li>{e(x)}</li>" for x in c['bullets']) + "</ul>")
            alt = f"{r['header']} {c['subj']} Sign 8x12"
            x = dict.fromkeys(SHOP_H, "")
            x.update({"Handle": c["handle"], "Title": c["title"], "Body (HTML)": body, "Vendor": "CGAP Industries",
                      "Product Category": "Business & Industrial > Signage > Safety & Warning Signs", "Type": "Safety Sign",
                      "Tags": f"CGAP Safety, {r['header']}, Made in USA, 8x12 Aluminum, Theme: {r['theme'].title()}, For: {r['buyer']}, Area: {c['subj']}, Sign Wave Y{part:02d}, New Signs",
                      "Published": "TRUE", "Option1 Name": "Title", "Option1 Value": "Default Title", "Variant SKU": r["sku"], "Variant Grams": "227",
                      "Variant Inventory Policy": "deny", "Variant Fulfillment Service": "manual", "Variant Price": "29.99", "Variant Requires Shipping": "TRUE",
                      "Variant Taxable": "TRUE", "Image Src": img(r), "Image Position": "1", "Image Alt Text": alt, "Gift Card": "FALSE",
                      "SEO Title": f"{r['header']} {c['subj']} {c['m'][0]} | CGAP Safety"[:70],
                      "SEO Description": f"{c['subj']} sign reads {c['reads']}. Heavy-Gauge Aluminum, pre-drilled, made in the USA."[:320],
                      "Variant Weight Unit": "oz", "Status": "active"})
            w.writerow(x)
            y = dict.fromkeys(SHOP_H, ""); y.update({"Handle": c["handle"], "Image Src": SPEC, "Image Position": "2", "Image Alt Text": alt + " aluminum specs"}); w.writerow(y)
    tpl = "/tmp/castgen/mega-out/V2_R33B_Amazon_01.xlsm"
    wb = openpyxl.load_workbook(tpl, keep_vba=True); ws = wb["Template"]
    hdr = [c.value for c in ws[5]]; col = {h: i + 1 for i, h in enumerate(hdr) if h}
    proto = {h: ws.cell(8, col[h]).value for h in col}
    for rr in range(8, ws.max_row + 1):
        for cc in range(1, ws.max_column + 1): ws.cell(rr, cc).value = None
    M = "[marketplace_id=ATVPDKIKX0DER]"; L = "[language_tag=en_US]"
    for i, (r, c) in enumerate(rows):
        d = dict(proto)
        d.update({"contribution_sku#1.value": r["sku"], f"item_name{M}{L}#1.value": c["title"],
                  f"main_product_image_locator{M}#1.media_location": img(r), f"product_description{M}{L}#1.value": c["desc"],
                  f"generic_keyword{M}{L}#1.value": c["kw"], f"part_number{M}#1.value": r["sku"],
                  f"recommended_uses_for_product{M}{L}#1.value": "Warning" if r["header"] in ("DANGER", "WARNING", "CAUTION") else "Safety"})
        for k in range(5): d[f"bullet_point{M}{L}#{k+1}.value"] = c["bullets"][k]
        for h, v in d.items():
            if h in col: ws.cell(8 + i, col[h]).value = v
    wb.save(f"{G}/out/Y_Amazon_{part:02d}.xlsm")
    print(part, len(rows), "rows written")

if __name__ == "__main__":
    a = sys.argv
    if a[1] == "plan": plan()
    elif a[1] == "render": render_rng(int(a[2]), int(a[3]))
    elif a[1] == "files": files(int(a[2]), int(a[3]), int(a[4]))
