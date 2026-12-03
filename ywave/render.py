"""CGAP 8x12 sign renderer (rebuilt Dec 2026 to match the V2 wave look).
render(header, lines, path) -> writes a 1500x1000 PNG."""
from PIL import Image, ImageDraw, ImageFont

FONT = "/home/claude/cgap/gen/fonts/Anton-Regular.ttf"
W, H = 1500, 1000
INK = (17, 17, 17)
HEAD = {
    "DANGER": dict(bg=INK),
    "WARNING": dict(bg=(255, 122, 0), fg=INK, tri=True),
    "CAUTION": dict(bg=(255, 210, 0), fg=INK, tri=True),
    "NOTICE": dict(bg=(0, 104, 180), fg=(255, 255, 255)),
    "SAFETY FIRST": dict(bg=(0, 135, 62), fg=(255, 255, 255)),
}
_fc = {}
def font(sz):
    if sz not in _fc: _fc[sz] = ImageFont.truetype(FONT, sz)
    return _fc[sz]

def fit(d, text, maxw, maxh, start):
    sz = start
    while sz > 20:
        b = d.textbbox((0, 0), text, font=font(sz))
        if b[2] - b[0] <= maxw and b[3] - b[1] <= maxh: return sz, b
        sz -= 4
    return sz, d.textbbox((0, 0), text, font=font(sz))

def ctext(d, text, cx, cy, sz, fill):
    b = d.textbbox((0, 0), text, font=font(sz))
    d.text((cx - (b[0] + b[2]) / 2, cy - (b[1] + b[3]) / 2), text, font=font(sz), fill=fill)

def triangle(d, x, y, h, fg, bg):
    w = h * 1.15
    d.polygon([(x + w / 2, y), (x, y + h), (x + w, y + h)], fill=fg)
    bw = h * 0.11
    d.rounded_rectangle([x + w / 2 - bw / 2, y + h * 0.33, x + w / 2 + bw / 2, y + h * 0.72], radius=bw / 2, fill=bg)
    r = h * 0.07
    d.ellipse([x + w / 2 - r, y + h * 0.80 - r, x + w / 2 + r, y + h * 0.80 + r], fill=bg)
    return w

def render(header, lines, path):
    im = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([4, 4, W - 5, H - 5], radius=34, outline=INK, width=10)
    hd = HEAD[header]
    d.rounded_rectangle([28, 28, W - 29, 412], radius=30, fill=hd["bg"])
    if header == "DANGER":
        d.ellipse([232, 62, 1268, 378], fill="white")
        d.ellipse([246, 74, 1254, 366], fill=(255, 0, 0))
        sz, _ = fit(d, "DANGER", 760, 150, 200)
        ctext(d, "DANGER", 750, 222, sz, "white")
    elif hd.get("tri"):
        sz, b = fit(d, header, 1000, 230, 300)
        tw = b[2] - b[0]; th = 255; gap = 45
        tot = th * 1.15 + gap + tw; x0 = (W - tot) / 2
        triangle(d, x0, 220 - th / 2, th, hd["fg"], hd["bg"])
        ctext(d, header, x0 + th * 1.15 + gap + tw / 2, 222, sz, hd["fg"])
    else:
        sz, _ = fit(d, header, 1380, 240, 300)
        ctext(d, header, 750, 222, sz, hd["fg"])
    lines = [l.upper() for l in lines if l][:3]
    n = len(lines); top, bot = 440, 950
    slot = (bot - top) / n
    sz = min(fit(d, l, 1410, slot * 0.72, 165)[0] for l in lines)
    for i, l in enumerate(lines):
        ctext(d, l, 750, top + slot * (i + 0.5), sz, (0, 0, 0))
    d.text((1466, 986), "cgapindustries.com", font=font(22), fill=(0, 0, 0), anchor="rs")
    im.quantize(colors=16).save(path, optimize=True)

if __name__ == "__main__":
    import os
    os.makedirs("/home/claude/cgap/gen/test", exist_ok=True)
    for h, ls in [("DANGER", ["HOT ASPHALT LUGGER", "KEEP LIDS CLOSED"]), ("CAUTION", ["EXTRUSION PRESS DUMMY BLOCK", "KEEP HANDS CLEAR"]),
                  ("WARNING", ["FACILITY BOILER SAMPLE LINE", "VERIFY SAFE BEFORE SAMPLING"]), ("NOTICE", ["CHEMICAL STORAGE", "KEEP CONTAINERS LABELED"]),
                  ("SAFETY FIRST", ["LUMBER BUNK SEPARATOR", "HARD HAT REQUIRED"])]:
        render(h, ls, f"/home/claude/cgap/gen/test/{h.replace(' ', '_')}.png")
    from PIL import Image as I
    ims = [I.open(f"/home/claude/cgap/gen/test/{h}.png").convert("RGB").resize((750, 500)) for h in ["DANGER", "CAUTION", "WARNING", "NOTICE"]]
    c = I.new("RGB", (1500, 1000), "white")
    for i, x in enumerate(ims): c.paste(x, ((i % 2) * 750, (i // 2) * 500))
    c.save("/home/claude/cgap/gen/test/sheet.png")
