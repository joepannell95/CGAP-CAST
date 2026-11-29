"""Build the static assets for the cgapenterprises.com upgrade.

Writes into ../assets/ (copied into site/ by build.sh):
  favicon.ico, favicon-32.png, apple-touch-icon.png, icon-512.png
  og-image.png (1200x630 link preview)
  img/signs/s01.webp .. s20.webp (real CGAP sign images for the sign strip)
"""
import glob
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'assets')
FONTS = os.path.join(HERE, 'fonts')
os.makedirs(os.path.join(OUT, 'img', 'signs'), exist_ok=True)

GREEN = (13, 26, 58)  # site navy (--navy)
ORANGE = (240, 160, 26)
INK = (13, 26, 58)
MUTED = (74, 82, 112)
BG = (244, 246, 250)
BORDER = (208, 213, 232)


def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


# ---------- favicons ----------
def icon(size):
    s = size * 4  # draw large, downsample for clean edges
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    r = int(s * 0.18)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=r, fill=GREEN)
    # "CGAP" in Bebas Neue, as wide as the tile allows
    target_w = s * 0.78
    fs = int(s * 0.6)
    f = font('BebasNeue-Regular.ttf', fs)
    while d.textlength('CGAP', font=f) > target_w and fs > 8:
        fs -= 2
        f = font('BebasNeue-Regular.ttf', fs)
    w = d.textlength('CGAP', font=f)
    bbox = d.textbbox((0, 0), 'CGAP', font=f)
    th = bbox[3] - bbox[1]
    x = (s - w) / 2
    y = (s - th) / 2 - bbox[1] - s * 0.05
    d.text((x, y), 'CGAP', font=f, fill=(255, 255, 255))
    # orange square, like the dots in the hero headline
    q = s * 0.11
    qx = (s - q) / 2
    qy = y + bbox[3] + s * 0.06
    d.rectangle([qx, qy, qx + q, qy + q], fill=ORANGE)
    return im.resize((size, size), Image.LANCZOS)


icon(32).save(os.path.join(OUT, 'favicon-32.png'))
icon(180).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'))  # iOS adds its own rounding
icon(512).save(os.path.join(OUT, 'icon-512.png'))
icon(256).save(os.path.join(OUT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])


# ---------- real sign images for the strip ----------
signs = sorted(glob.glob(os.path.join(HERE, 'signs_raw', 's*.png')))
for p in signs:
    im = Image.open(p).convert('RGB').resize((390, 260), Image.LANCZOS)
    im.save(os.path.join(OUT, 'img', 'signs', os.path.basename(p).replace('.png', '.webp')), 'WEBP', quality=82, method=6)


# ---------- link preview image ----------
W, H = 1200, 630
og = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(og)
# faint grid like the hero's network background
for gx in range(0, W, 40):
    d.line([(gx, 0), (gx, H)], fill=(234, 236, 242))
for gy in range(0, H, 40):
    d.line([(0, gy), (W, gy)], fill=(234, 236, 242))

pad = 64
# eyebrow
d.rectangle([pad, 86, pad + 36, 89], fill=ORANGE)
d.text((pad + 50, 74), 'CGAP ENTERPRISES  ·  OPERATING COMPANY', font=font('BarlowCondensed-SemiBold.ttf', 26), fill=MUTED)

# headline, two lines, orange square after each GAP like the site
hf = font('BebasNeue-Regular.ttf', 132)
lines = ['SEE THE GAP', 'CLOSE THE GAP']
y = 122
for ln in lines:
    d.text((pad, y), ln, font=hf, fill=INK)
    w = d.textlength(ln, font=hf)
    bb = d.textbbox((pad, y), ln, font=hf)
    q = 22
    d.rectangle([pad + w + 8, bb[3] - q, pad + w + 8 + q, bb[3]], fill=ORANGE)
    y += 124

# divisions line
d.text((pad, 400), 'CGAP SAFETY   ·   POTENTIAM   ·   REDCELL   ·   LINEMAPS', font=font('BarlowCondensed-Bold.ttf', 30), fill=GREEN)
d.text((pad, 442), 'Safety signs made in Amory, Mississippi.', font=font('Barlow-Medium.ttf', 28), fill=MUTED)
d.text((pad, 478), 'Software and technology for the field.', font=font('Barlow-Medium.ttf', 28), fill=MUTED)

# bottom bar
d.rectangle([0, H - 64, W, H], fill=GREEN)
d.text((pad, H - 50), 'cgapenterprises.com', font=font('BarlowCondensed-SemiBold.ttf', 30), fill=(255, 255, 255))
f2 = font('BarlowCondensed-SemiBold.ttf', 26)
right = 'SAM.gov registered  ·  CAGE 208U8'
d.text((W - pad - d.textlength(right, font=f2), H - 47), right, font=f2, fill=(200, 206, 228))

# a small stack of real signs on the right
picks = ['s01', 's02', 's03', 's05']
sw, sh = 300, 200
pos = [(820, 70), (850, 190), (800, 310), (870, 330)]
cards = []
for k, (px, py) in zip(picks, pos):
    im = Image.open(os.path.join(HERE, 'signs_raw', k + '.png')).convert('RGB').resize((sw, sh), Image.LANCZOS)
    cards.append((im, px, py))
for im, px, py in cards[:3]:
    shadow = Image.new('RGBA', (sw + 16, sh + 16), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([8, 10, sw + 8, sh + 10], radius=10, fill=(0, 0, 0, 40))
    og.paste(shadow, (px - 8, py - 8), shadow)
    frame = Image.new('RGB', (sw + 6, sh + 6), BORDER)
    frame.paste(im, (3, 3))
    og.paste(frame, (px - 3, py - 3))
og.save(os.path.join(OUT, 'og-image.png'), optimize=True)

print('assets written to', OUT)
for root, _, files in os.walk(OUT):
    for fn in sorted(files):
        p = os.path.join(root, fn)
        print(os.path.relpath(p, OUT), os.path.getsize(p))
