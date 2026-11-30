# Custom logo utility marker sign renderer (8 x 12 in portrait, 200 px per inch).
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, sys
S = 200
W, H = 8 * S, 12 * S
HB = '/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreheros-bold.otf'
HCB = '/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreheroscn-bold.otf'
ANT = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
ANT_STEM = 0.194  # Anton stem width / cap height (measured)
REG_CAP_IN = 1.32  # 1 in letters with a 1/4 in stroke (49 CFR 192.707(d), 195.410(a)(2)) need cap >= 1.29 in Anton
ORANGE = (245, 124, 0)
BLACK = (17, 17, 17)
WHITE = (255, 255, 255)
LINES = {
    'fiber':    dict(label='Fiber Optic Cable',  words=['BURIED', 'FIBER OPTIC', 'CABLE'], color=(245, 124, 0), ink=BLACK),
    'phone':    dict(label='Telephone Cable',    words=['BURIED', 'TELEPHONE', 'CABLE'],   color=(245, 124, 0), ink=BLACK),
    'gas':      dict(label='Gas Pipeline',       words=['GAS', 'PIPELINE'],                color=(255, 210, 0), ink=BLACK, reg=True),
    'petro':    dict(label='Petroleum Pipeline', words=['PETROLEUM', 'PIPELINE'],          color=(255, 210, 0), ink=BLACK, reg=True),
    'electric': dict(label='Electric Line',      words=['BURIED', 'ELECTRIC', 'LINE'],     color=(214, 24, 42), ink=WHITE),
    'water':    dict(label='Water Line',         words=['BURIED', 'WATER', 'LINE'],        color=(11, 92, 173), ink=WHITE),
    'sewer':    dict(label='Sewer Line',         words=['BURIED', 'SEWER', 'LINE'],        color=(16, 138, 69), ink=WHITE),
    'custom':   dict(label='Your Wording',       words=['YOUR LINE', 'WORDING', 'HERE'],   color=(245, 124, 0), ink=BLACK),
}
HEADERS = {'WARNING': ((245, 124, 0), (17, 17, 17)), 'CAUTION': ((255, 210, 0), (17, 17, 17)), 'DANGER': ((200, 16, 46), (255, 255, 255))}
_fc = {}
def font(path, size):
    k = (path, int(size))
    if k not in _fc: _fc[k] = ImageFont.truetype(path, int(size))
    return _fc[k]
def cap_ratio(path):
    f = font(path, 1000); b = f.getbbox('H', anchor='ls'); return (b[3] - b[1]) / 1000.0
def size_for(path, text, cap_px, max_w):
    sz = cap_px / cap_ratio(path)
    while sz > 10 and font(path, sz).getlength(text) > max_w: sz -= 2
    return int(sz)
def ctext(d, text, path, sz, cx, base, fill):
    d.text((cx, base), text, font=font(path, sz), fill=fill, anchor='ms')
def alert_symbol(d, x, base, h, tri, mark):
    # equilateral triangle sitting on the baseline, exclamation mark inside
    w = h * 1.155
    d.polygon([(x, base), (x + w, base), (x + w / 2, base - h)], fill=tri)
    bw = h * 0.13
    cx = x + w / 2
    d.rounded_rectangle([cx - bw / 2, base - h * 0.70, cx + bw / 2, base - h * 0.30], radius=bw / 2, fill=mark)
    d.ellipse([cx - bw * 0.62, base - h * 0.235, cx + bw * 0.62, base - h * 0.235 + bw * 1.24], fill=mark)
    return w
def dashed_rrect(d, box, r, color, width, dash, gap):
    x0, y0, x1, y1 = box
    segs = []
    import math
    # straight edges
    def hline(y, a, b):
        x = a
        while x < b:
            d.line([(x, y), (min(x + dash, b), y)], fill=color, width=width); x += dash + gap
    def vline(x, a, b):
        y = a
        while y < b:
            d.line([(x, y), (x, min(y + dash, b))], fill=color, width=width); y += dash + gap
    hline(y0, x0 + r, x1 - r); hline(y1, x0 + r, x1 - r); vline(x0, y0 + r, y1 - r); vline(x1, y0 + r, y1 - r)
    for (cx, cy, a0) in [(x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90)]:
        d.arc([cx - r, cy - r, cx + r, cy + r], a0, a0 + 90, fill=color, width=width)

def sign(kind, company='YOUR COMPANY NAME', phone='(000) 000-0000', logo=None, header='WARNING', words=None):
    L = dict(LINES[kind])
    if words: L['words'] = [w.upper() for w in words if w.strip()]
    HBG, HINK = HEADERS[header]
    im = Image.new('RGB', (W, H), WHITE)
    d = ImageDraw.Draw(im)
    # header
    HDR = int(2.0 * S)
    d.rectangle([0, 0, W, HDR], fill=HBG)
    cap = int(REG_CAP_IN * S)
    sym_h = cap * 1.0
    gap = 0.14 * S
    t = header
    hs = size_for(ANT, t, cap, W - 0.6 * S - sym_h * 1.155 - gap)
    tw = font(ANT, hs).getlength(t)
    total = sym_h * 1.155 + gap + tw
    x0 = (W - total) / 2
    hdr_cap = cap_ratio(ANT) * hs
    base = HDR / 2 + hdr_cap / 2
    alert_symbol(d, x0, base, sym_h, HINK, HBG)
    d.text((x0 + sym_h * 1.155 + gap, base), t, font=font(ANT, hs), fill=HINK, anchor='ls')
    # logo area
    lb = [int(0.75 * S), int(2.25 * S), int(W - 0.75 * S), int(4.25 * S)]
    if logo is None:
        dashed_rrect(d, lb, int(0.14 * S), (168, 168, 168), 6, 26, 16)
        lc = int(0.36 * S)
        ls = size_for(HB, 'YOUR LOGO HERE', lc, lb[2] - lb[0] - 0.6 * S)
        ctext(d, 'YOUR LOGO HERE', HB, ls, W / 2, (lb[1] + lb[3]) / 2 + lc / 2, (150, 150, 150))
    else:
        lg = logo.convert('RGBA'); bw, bh = lb[2] - lb[0], lb[3] - lb[1]
        r = min(bw / lg.width, bh / lg.height); lg = lg.resize((int(lg.width * r), int(lg.height * r)), Image.LANCZOS)
        im.paste(lg, (lb[0] + (bw - lg.width) // 2, lb[1] + (bh - lg.height) // 2), lg)
    # line wording
    top, bot = 4.42 * S, 7.72 * S
    n = len(L['words'])
    lgap_ratio = 0.22
    cap_w = (bot - top) / (n + (n - 1) * lgap_ratio)
    if L.get('reg'): cap_w = max(cap_w, REG_CAP_IN * S)
    cap_w = min(cap_w, 1.45 * S)
    maxw = W - 0.6 * S
    sz = min(size_for(ANT, w, cap_w, maxw) for w in L['words'])
    capp = cap_ratio(ANT) * sz
    blockh = n * capp + (n - 1) * capp * lgap_ratio
    y = top + ((bot - top) - blockh) / 2 + capp
    for w in L['words']:
        ctext(d, w, ANT, sz, W / 2, y, BLACK); y += capp * (1 + lgap_ratio)
    words_cap = capp
    # 811 band
    b0, b1 = int(7.98 * S), int(8.92 * S)
    d.rectangle([0, b0, W, b1], fill=L['color'])
    bc = int(0.46 * S)
    bs = size_for(HCB, 'CALL 811 BEFORE YOU DIG', bc, W - 0.9 * S)
    bcap = cap_ratio(HCB) * bs
    ctext(d, 'CALL 811 BEFORE YOU DIG', HCB, bs, W / 2, (b0 + b1) / 2 + bcap / 2, L['ink'])
    # company and 24 hour phone
    cc = int(0.58 * S)
    cs = size_for(HCB, company, cc, W - 0.9 * S)
    ccap = cap_ratio(HCB) * cs
    ctext(d, company, HCB, cs, W / 2, 9.20 * S + ccap, BLACK)
    ec = int(0.28 * S)
    es = size_for(HB, '24 HOUR EMERGENCY', ec, W - 1.2 * S)
    ctext(d, '24 HOUR EMERGENCY', HB, es, W / 2, 10.30 * S, BLACK)
    pc = int(0.66 * S)
    ps = size_for(HB, phone, pc, W - 0.9 * S)
    pcap = cap_ratio(HB) * ps
    ctext(d, phone, HB, ps, W / 2, 10.46 * S + pcap, BLACK)
    # border and holes
    m = int(0.12 * S)
    d.rounded_rectangle([m, m, W - m, H - m], radius=int(0.22 * S), outline=BLACK, width=int(0.05 * S))
    hr = int(0.10 * S)
    for (hx, hy) in [(0.42, 0.42), (7.58, 0.42), (0.42, 11.58), (7.58, 11.58)]:
        cx, cy = hx * S, hy * S
        d.ellipse([cx - hr, cy - hr, cx + hr, cy + hr], fill=(232, 232, 232), outline=(120, 120, 120), width=4)
    # rounded corners
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, W - 1, H - 1], radius=int(0.32 * S), fill=255)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.paste(im, (0, 0), mask)
    meta = dict(header_cap_in=round(hdr_cap / S, 3), header_stroke_in=round(hdr_cap * ANT_STEM / S, 3), words_cap_in=round(words_cap / S, 3), words_stroke_in=round(words_cap * ANT_STEM / S, 3))
    return out, meta

def on_canvas(sg, size=2000, h=1840):
    r = h / sg.height
    s2 = sg.resize((int(sg.width * r), int(sg.height * r)), Image.LANCZOS)
    cv = Image.new('RGB', (size, size), WHITE)
    x, y = (size - s2.width) // 2, (size - s2.height) // 2
    sh = Image.new('L', (size, size), 0)
    ImageDraw.Draw(sh).rounded_rectangle([x + 10, y + 18, x + s2.width + 10, y + s2.height + 18], radius=int(0.32 * S * r), fill=70)
    sh = sh.filter(ImageFilter.GaussianBlur(22))
    cv.paste(Image.new('RGB', (size, size), (60, 60, 60)), (0, 0), sh)
    cv.paste(s2, (x, y), s2)
    ImageDraw.Draw(cv).rounded_rectangle([x, y, x + s2.width - 1, y + s2.height - 1], radius=int(0.32 * S * r), outline=(200, 200, 200), width=2)
    return cv

if __name__ == '__main__':
    os.makedirs('out', exist_ok=True)
    for k in LINES:
        sg, meta = sign(k)
        sg.save(f'out/raw-{k}.png')
        on_canvas(sg).save(f'out/logo-marker-{k}.png', optimize=True)
        print(k, meta)
