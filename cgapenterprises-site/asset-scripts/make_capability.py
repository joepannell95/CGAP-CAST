"""One-page capability statement for CGAP Enterprises LLC (Letter size).

Output: ../assets/CGAP-Enterprises-Capability-Statement.pdf
Facts only from what Joseph has stated: SAM.gov active, UEI, CAGE, public
address, phone and email, products, Made in USA, two-day shipping.
"""
import os

from reportlab.lib.colors import Color, HexColor, white
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Frame, Paragraph, Spacer

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, 'fonts')
OUT = os.path.join(os.path.dirname(HERE), 'assets', 'CGAP-Enterprises-Capability-Statement.pdf')

for name, fn in [('Bebas', 'BebasNeue-Regular.ttf'), ('Barlow', 'Barlow-Regular.ttf'),
                 ('Barlow-Medium', 'Barlow-Medium.ttf'), ('Barlow-SemiBold', 'Barlow-SemiBold.ttf'),
                 ('Barlow-Bold', 'Barlow-Bold.ttf'), ('BarlowC-SemiBold', 'BarlowCondensed-SemiBold.ttf'),
                 ('BarlowC-Bold', 'BarlowCondensed-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name, os.path.join(FONTS, fn)))
pdfmetrics.registerFontFamily('Barlow', normal='Barlow', bold='Barlow-Bold', italic='Barlow', boldItalic='Barlow-Bold')

# smaller copies of the sign images so the PDF stays light
from PIL import Image
SMALL = os.path.join(HERE, 'signs_small')
os.makedirs(SMALL, exist_ok=True)
for k in ['s01', 's02', 's03', 's04']:
    Image.open(os.path.join(HERE, 'signs_raw', k + '.png')).convert('RGB').resize((600, 400), Image.LANCZOS).save(os.path.join(SMALL, k + '.jpg'), quality=86)

GREEN = HexColor('#0d1a3a')  # site navy
GREEN_LIGHT = HexColor('#eaecf2')
ORANGE = HexColor('#f0a01a')
INK = HexColor('#0d1a3a')
MUTED = HexColor('#4a5270')
BORDER = HexColor('#d0d5e8')

W, H = letter
M = 40

h_style = ParagraphStyle('h', fontName='BarlowC-Bold', fontSize=12.5, leading=15, textColor=GREEN, spaceBefore=10, spaceAfter=4)
body = ParagraphStyle('b', fontName='Barlow', fontSize=9.6, leading=13.2, textColor=INK, alignment=TA_LEFT)
bullet = ParagraphStyle('bl', parent=body, leftIndent=11, bulletIndent=0, spaceAfter=2.2)
side_h = ParagraphStyle('sh', fontName='BarlowC-Bold', fontSize=12, leading=14, textColor=GREEN, spaceBefore=8, spaceAfter=3)
side_k = ParagraphStyle('sk', fontName='Barlow-SemiBold', fontSize=7.6, leading=9.5, textColor=MUTED)
side_v = ParagraphStyle('sv', fontName='Barlow-SemiBold', fontSize=10, leading=12.5, textColor=INK, spaceAfter=5)


def bl(text):
    return Paragraph(text, bullet, bulletText='•')


c = canvas.Canvas(OUT, pagesize=letter)
c.setTitle('CGAP Enterprises LLC Capability Statement')
c.setAuthor('CGAP Enterprises LLC')
c.setSubject('Capability statement')

# header band
band = 104
c.setFillColor(GREEN)
c.rect(0, H - band, W, band, stroke=0, fill=1)
c.setFillColor(white)
c.setFont('Bebas', 40)
c.drawString(M, H - 56, 'CGAP ENTERPRISES LLC')
c.setFillColor(ORANGE)
c.setFont('BarlowC-SemiBold', 13)
c.drawString(M + 1, H - 80, 'C A P A B I L I T Y   S T A T E M E N T')
c.setFillColor(white)
c.setFont('Barlow-Medium', 12)
c.drawRightString(W - M, H - 50, 'See The Gap. Close The Gap.')
c.setFont('Barlow', 9.5)
c.setFillColor(Color(0.78, 0.81, 0.89))
c.drawRightString(W - M, H - 68, 'Amory, Mississippi  ·  cgapenterprises.com')
c.setFillColor(ORANGE)
c.rect(0, H - band - 4, W, 4, stroke=0, fill=1)

# right column box
col_gap = 22
side_w = 182
side_x = W - M - side_w
top = H - band - 22
bottom = 64
c.setFillColor(GREEN_LIGHT)
c.setStrokeColor(BORDER)
c.roundRect(side_x, bottom, side_w, top - bottom, 6, stroke=1, fill=1)

side = [
    Paragraph('COMPANY DATA', side_h),
    Paragraph('LEGAL NAME', side_k), Paragraph('CGAP Enterprises LLC', side_v),
    Paragraph('BRANDS', side_k), Paragraph('CGAP Safety, CGAP Industries', side_v),
    Paragraph('UEI', side_k), Paragraph('NCWXZMBWLV69', side_v),
    Paragraph('CAGE CODE', side_k), Paragraph('208U8', side_v),
    Paragraph('SAM.GOV', side_k), Paragraph('Active registration', side_v),
    Paragraph('MADE IN', side_k), Paragraph('Amory, Mississippi, USA', side_v),
    Spacer(1, 4),
    Paragraph('CONTACT', side_h),
    Paragraph('POINT OF CONTACT', side_k), Paragraph('Joseph Pannell', side_v),
    Paragraph('EMAIL', side_k), Paragraph('info@cgapenterprises.com', side_v),
    Paragraph('PHONE', side_k), Paragraph('(662) 491-1803', side_v),
    Paragraph('ADDRESS', side_k), Paragraph('60259 Cotton Gin Port Rd<br/>Amory, MS 38821', side_v),
    Paragraph('WEB', side_k), Paragraph('cgapenterprises.com<br/>cgapindustries.com', side_v),
]
Frame(side_x + 12, bottom + 8, side_w - 24, top - bottom - 16, leftPadding=0, rightPadding=0, topPadding=4, bottomPadding=0, showBoundary=0).addFromList(side, c)

# main column
main_w = side_x - col_gap - M
main = [
    Paragraph('COMPANY OVERVIEW', h_style),
    Paragraph('CGAP Enterprises LLC is an operating company in Amory, Mississippi. It finds overlooked problems in safety, '
              'compliance, infrastructure and risk visibility, then builds focused divisions to close them. Its largest '
              'division, CGAP Safety, makes hyper-specific industrial safety signs for facilities, utilities, municipalities '
              'and contractors.', body),
    Paragraph('CORE CAPABILITIES', h_style),
    bl('Industrial safety signs in DANGER, WARNING, CAUTION, NOTICE and SAFETY FIRST formats, worded for the exact hazard and location'),
    bl('More than 500,000 sign designs covering utilities, water and wastewater, manufacturing, public works, schools and more'),
    bl('Facility and system sign kits, so a whole site can be ordered at once'),
    bl('Custom signs made to the customer’s own wording'),
    bl('Heavy-Gauge Aluminum, rust-resistant, made in Amory, Mississippi'),
    bl('Layouts in the ANSI Z535 style, aligned with OSHA signage requirements'),
    Paragraph('DIVISIONS', h_style),
    bl('<b>CGAP Safety</b>: industrial safety signs and facility sign kits (cgapindustries.com)'),
    bl('<b>Potentiam</b>: utility pole monitoring technology'),
    bl('<b>RedCell</b>: risk intelligence software for internet service providers'),
    bl('<b>LineMaps</b>: field mapping and documentation software (linemaps.net)'),
    Paragraph('DIFFERENTIATORS', h_style),
    bl('Hyper-specific: each sign names the equipment, the hazard and the action, not a generic category'),
    bl('Made in USA, in-house in Amory, Mississippi'),
    bl('Orders ship within two business days'),
    bl('Volume pricing for agencies, utilities and multi-site orders'),
    bl('Quotes and purchase orders handled by email at info@cgapenterprises.com'),
]
Frame(M, bottom + 96, main_w, top - bottom - 96, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0, showBoundary=0).addFromList(main, c)

# strip of real signs at the bottom of the main column
imgs = ['s02', 's01', 's03', 's04']
gap = 6
iw = (main_w - gap * 3) / 4
ih = iw * 2 / 3
for i, k in enumerate(imgs):
    x = M + i * (iw + gap)
    c.drawImage(os.path.join(SMALL, k + '.jpg'), x, bottom + 14, width=iw, height=ih, preserveAspectRatio=True, mask='auto')
c.setFillColor(MUTED)
c.setFont('Barlow', 7.5)
c.drawString(M, bottom + 14 + ih + 5, 'A few of the signs CGAP Safety makes')

# footer
c.setStrokeColor(BORDER)
c.line(M, 46, W - M, 46)
c.setFillColor(MUTED)
c.setFont('Barlow', 8)
c.drawString(M, 32, 'CGAP Enterprises LLC  ·  Amory, Mississippi  ·  cgapenterprises.com')
c.drawRightString(W - M, 32, 'November 2026')

c.showPage()
c.save()
print('wrote', OUT, os.path.getsize(OUT))
