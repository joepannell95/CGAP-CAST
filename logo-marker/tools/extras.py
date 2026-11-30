from PIL import Image, ImageDraw, ImageFilter
from render import sign, LINES, font, ANT, HB, HCB, cap_ratio, ORANGE, BLACK, WHITE, S
HR = '/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreheros-regular.otf'
def place(cv, sg, x, y, h):
    r = h / sg.height
    s2 = sg.resize((int(sg.width * r), int(sg.height * r)), Image.LANCZOS)
    sh = Image.new('L', cv.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle([x + 6, y + 10, x + s2.width + 6, y + s2.height + 10], radius=int(0.32 * S * r), fill=60)
    sh = sh.filter(ImageFilter.GaussianBlur(12))
    cv.paste(Image.new('RGB', cv.size, (60, 60, 60)), (0, 0), sh)
    cv.paste(s2, (x, y), s2)
    ImageDraw.Draw(cv).rounded_rectangle([x, y, x + s2.width - 1, y + s2.height - 1], radius=int(0.32 * S * r), outline=(200, 200, 200), width=2)
    return s2.width, s2.height, r
def ctr(d, cx, base, text, path, size, fill):
    d.text((cx, base), text, font=font(path, size), fill=fill, anchor='ms')
# 1) line type chart
cv = Image.new('RGB', (2000, 2000), WHITE); d = ImageDraw.Draw(cv)
ctr(d, 1000, 190, 'PICK YOUR LINE TYPE', ANT, 150, BLACK)
ctr(d, 1000, 280, 'The 811 band is color-coded to the APWA uniform color code', HR, 52, (70, 70, 70))
keys = ['fiber', 'phone', 'gas', 'petro', 'electric', 'water', 'sewer', 'custom']
cw, ch = 430, 645
for i, k in enumerate(keys):
    col, row = i % 4, i // 4
    x = 70 + col * 470; y = 360 + row * 820
    sg, _ = sign(k)
    w, h, r = place(cv, sg, x, y, ch)
    ctr(d, x + w // 2, y + h + 80, LINES[k]['label'], HB, 46, BLACK)
cv.save('out/logo-marker-line-types.png', optimize=True)
# 2) how it works
cv = Image.new('RGB', (2000, 2000), WHITE); d = ImageDraw.Draw(cv)
ctr(d, 1000, 175, 'BUILT FOR YOUR RIGHT-OF-WAY', ANT, 136, BLACK)
ctr(d, 1000, 262, 'Your logo, your line type, your 24 hour number', HB, 56, (70, 70, 70))
sg, _ = sign('fiber')
x0, y0 = 80, 330
w, h, r = place(cv, sg, x0, y0, 1600)
ry = lambda yin: y0 + yin * S * r
steps = [
    (1, 'Your logo', ['Printed in full color', 'in the logo spot'], ry(3.25)),
    (2, 'Your line type', ['Fiber, telephone, gas,', 'petroleum, electric, water,', 'sewer or your own wording'], ry(6.05)),
    (3, 'Your company name', ['and 24 hour emergency', 'number under Call 811'], ry(9.85)),
]
bx = x0 + w + 95
for n, t, lines, cy in steps:
    d.line([(x0 + w + 12, cy), (bx - 50, cy)], fill=(150, 150, 150), width=5)
    R = 48
    d.ellipse([bx - R, cy - R, bx + R, cy + R], fill=BLACK)
    d.text((bx, cy + 23), str(n), font=font(HB, 66), fill=WHITE, anchor='ms')
    tx = bx + 75
    d.text((tx, cy + 22), t, font=font(HB, 62), fill=BLACK, anchor='ls')
    yy = cy + 100
    for ln in lines:
        d.text((tx, yy), ln, font=font(HR, 44), fill=(60, 60, 60), anchor='ls'); yy += 58
cv.save('out/logo-marker-how-it-works.png', optimize=True)
print('ok')
