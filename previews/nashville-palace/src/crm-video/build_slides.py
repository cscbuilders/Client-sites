# Builds the 1920x1080 slides for the Nashville Palace partnership · Penny CRM video.
# Run from this folder: python3 build_slides.py  -> slides/NN_id.png
import json, os, textwrap
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import segno

W, H = 1920, 1080
MAROON = (58, 10, 18); DEEP = (26, 5, 9); GOLD = (232, 176, 60); CREAM = (250, 240, 220); RED = (210, 30, 40)
F = lambda f, s: ImageFont.truetype(f, s)
RYE = 'fonts/Rye-Regular.ttf'; OSW = 'fonts/Oswald.ttf'
INTER = '/usr/share/fonts/opentype/inter/Inter-Regular.otf'
INTERB = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
URL = 'https://previews.centerstagehq.app/nashville-palace/crm/'
S = json.load(open('script.json'))
os.makedirs('slides', exist_ok=True)


def bg():
    im = Image.new('RGB', (W, H), DEEP)
    g = Image.new('L', (W, H), 0); d = ImageDraw.Draw(g)
    for r in range(1400, 0, -20):
        d.ellipse((W * .35 - r, H * .45 - r * .75, W * .35 + r, H * .45 + r * .75), fill=int(255 * (1 - r / 1400) ** .7))
    im.paste(Image.new('RGB', (W, H), MAROON), (0, 0), g.filter(ImageFilter.GaussianBlur(40)))
    d = ImageDraw.Draw(im)
    for x in range(0, W, 6):  # faint wood grain lines
        d.line((x, 0, x, H), fill=(0, 0, 0), width=1) if x % 96 == 0 else None
    return im


def fit_text(d, text, font, size, maxw, maxlines=3, minsize=36):
    while size >= minsize:
        f = F(font, size)
        words = text.split(); lines = []; cur = ''
        for w in words:
            t = (cur + ' ' + w).strip()
            if d.textlength(t, font=f) <= maxw: cur = t
            else: lines.append(cur); cur = w
        lines.append(cur)
        if len(lines) <= maxlines: return f, lines
        size -= 4
    return f, lines


def shadow_card(im, card, xy, radius=22, border=None):
    x, y = xy; w, h = card.size
    sh = Image.new('L', (w + 120, h + 120), 0)
    ImageDraw.Draw(sh).rounded_rectangle((60, 70, 60 + w, 70 + h), radius, fill=170)
    im.paste((0, 0, 0), (x - 60, y - 60), sh.filter(ImageFilter.GaussianBlur(28)))
    m = Image.new('L', card.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), radius, fill=255)
    im.paste(card.convert('RGB'), (x, y), m)
    if border:
        ImageDraw.Draw(im).rounded_rectangle((x, y, x + w - 1, y + h - 1), radius, outline=border, width=4)


def shot(path, box, maxw, maxh):
    c = Image.open(path).convert('RGB').crop(box)
    c.thumbnail((maxw, maxh), Image.LANCZOS)
    if c.width < maxw and c.height < maxh:
        s = min(maxw / c.width, maxh / c.height); c = c.resize((int(c.width * s), int(c.height * s)), Image.LANCZOS)
    return c


def browser(c):
    """wrap a page capture in a simple browser frame"""
    bar = 46
    fr = Image.new('RGB', (c.width, c.height + bar), (238, 232, 222))
    d = ImageDraw.Draw(fr)
    for i, col in enumerate([(236, 95, 86), (245, 190, 80), (98, 197, 84)]):
        d.ellipse((18 + i * 26, 15, 34 + i * 26, 31), fill=col)
    d.rounded_rectangle((120, 9, c.width - 30, 37), 14, fill=(255, 255, 255))
    d.text((140, 13), 'previews.centerstagehq.app/nashville-palace/crm', font=F(INTER, 18), fill=(90, 80, 70))
    fr.paste(c, (0, bar))
    return fr


def logo(path, size):
    im = Image.open(path).convert('RGBA'); im.thumbnail((size, size), Image.LANCZOS); return im


def text_col(im, s, x=110, w=700, top=None):
    d = ImageDraw.Draw(im)
    kf = F(OSW, 34); kf.set_variation_by_axes([600]) if hasattr(kf, 'set_variation_by_axes') else None
    hf, hl = fit_text(d, s['head'], RYE, 76, w, 3, 52)
    bf, bl = fit_text(d, s['say'], INTER, 36, w, 8, 28)
    lh_h = int(hf.size * 1.18); lh_b = int(bf.size * 1.45)
    total = 50 + len(hl) * lh_h + 36 + len(bl) * lh_b
    y = top if top is not None else (H - total) // 2
    d.text((x, y), s['kicker'].upper(), font=kf, fill=GOLD); y += 62
    d.line((x, y, x + 90, y), fill=GOLD, width=3); y += 24
    for l in hl: d.text((x, y), l, font=hf, fill=CREAM); y += lh_h
    y += 22
    for l in bl: d.text((x, y), l, font=bf, fill=(236, 222, 200)); y += lh_b


def corner_logo(im):
    lg = logo('img/palace.png', 130)
    im.paste(lg, (96, 28), lg)


def qr(size, dark=(26, 5, 9), light=CREAM):
    q = segno.make(URL, error='m')
    q.save('/tmp/_qr.png', scale=20, border=2, dark='#%02x%02x%02x' % dark, light='#%02x%02x%02x' % light)
    return Image.open('/tmp/_qr.png').convert('RGB').resize((size, size), Image.NEAREST)


def photo_full(path, darken=.45):
    p = Image.open(path).convert('RGB')
    s = max(W / p.width, H / p.height); p = p.resize((int(p.width * s) + 1, int(p.height * s) + 1), Image.LANCZOS)
    p = p.crop(((p.width - W) // 2, (p.height - H) // 2, (p.width - W) // 2 + W, (p.height - H) // 2 + H))
    ov = Image.new('L', (W, H), 0); d = ImageDraw.Draw(ov)
    for x in range(W): d.line((x, 0, x, H), fill=int(255 * min(.93, max(darken, 1.25 - x / 1350))))
    return Image.composite(Image.new('RGB', (W, H), DEEP), p, ov)


def right_card(im, card, cx=1380, cy=560, border=GOLD):
    shadow_card(im, card, (cx - card.width // 2, cy - card.height // 2), border=border)



PHONES = {'guests': 'guests', 'guests2': 'guests2', 'day': 'day', 'day2': 'day2', 'board': 'board',
          'week2': 'week2', 'guest': 'guest', 'group': 'group'}


def phone(name, h=930):
    p = Image.open('cap/%s.jpg' % name).convert('RGB')
    s = h / p.height; p = p.resize((int(p.width * s), h), Image.LANCZOS)
    m = Image.new('L', p.size, 0); ImageDraw.Draw(m).rounded_rectangle((2, 2, p.width - 3, p.height - 3), 44, fill=255)
    out = Image.new('RGB', (p.width + 24, p.height + 24), (14, 3, 6))
    om = Image.new('L', out.size, 0); ImageDraw.Draw(om).rounded_rectangle((0, 0, out.width - 1, out.height - 1), 56, fill=255)
    out.paste(p, (12, 12), m)
    return out, om


def place_phone(im, name, cx=1390):
    ph, m = phone(name)
    x = cx - ph.width // 2; y = (H - ph.height) // 2
    sh = Image.new('L', (ph.width + 160, ph.height + 160), 0)
    ImageDraw.Draw(sh).rounded_rectangle((80, 95, 80 + ph.width, 95 + ph.height), 60, fill=190)
    im.paste((0, 0, 0), (x - 80, y - 80), sh.filter(ImageFilter.GaussianBlur(34)))
    im.paste(ph, (x, y), m)
    ImageDraw.Draw(im).rounded_rectangle((x, y, x + ph.width - 1, y + ph.height - 1), 56, outline=GOLD, width=3)
    sample_badge(im, x + ph.width + 24, y + 40)


def sample_badge(im, x, y):
    d = ImageDraw.Draw(im); f = F(OSW, 26); t = 'SAMPLE DATA'
    tw = d.textlength(t, font=f)
    d.rounded_rectangle((x, y, x + tw + 36, y + 46), 23, outline=GOLD, width=2)
    d.text((x + 18, y + 4), t, font=f, fill=GOLD)


def build(s):
    i = s['id']
    if i in ('title', 'end'):
        im = bg(); d = ImageDraw.Draw(im)
        lg = logo('img/palace.png', 520); im.paste(lg, ((W - lg.width) // 2, 110), lg)
        hf, hl = fit_text(d, s['head'], RYE, 92, 1600, 2, 60)
        y = 600
        for l in hl:
            d.text(((W - d.textlength(l, font=hf)) // 2, y), l, font=hf, fill=CREAM); y += int(hf.size * 1.2)
        kf = F(OSW, 40)
        t = 'PENNY CRM · WITH CENTER STAGE HQ' if i == 'title' else 'PENNY CRM · IN THE CENTER STAGE HQ APP'
        d.line((W // 2 - 200, y + 14, W // 2 + 200, y + 14), fill=GOLD, width=3)
        d.text(((W - d.textlength(t, font=kf)) // 2, y + 34), t, font=kf, fill=GOLD)
        if i == 'end':
            sf = F(INTER, 28); t = 'Download Center Stage HQ on the App Store  ·  All names and numbers shown are sample data'
            d.text(((W - d.textlength(t, font=sf)) // 2, y + 120), t, font=sf, fill=(236, 222, 200))
        return im
    im = bg(); corner_logo(im)
    if i in PHONES:
        place_phone(im, PHONES[i]); text_col(im, s, w=760); return im
    if i == 'why':
        right_card(im, browser(shot('cap/hero.jpg', (0, 56, 1450, 823), 1000, 720)), cx=1360)
        text_col(im, s, w=640); return im
    if i == 'calc':
        right_card(im, shot('cap/calc.jpg', (0, 0, 1438, 835), 1020, 760), cx=1350)
        sample_badge(im, 1350 - 120, 1000)
        text_col(im, s, w=600); return im
    if i in ('start', 'access'):
        d = ImageDraw.Draw(im)
        steps = [('THE WORKSPACE', "The Palace's own Penny", 'Its own workspace in the Center Stage HQ app. Only the Palace team sees it.'),
                 ('SIGNING IN', 'A link in their inbox', 'A free Center Stage HQ account, or Sign in with Google.'),
                 ('DAY ONE', 'Already filled in', 'Guest list from the door scans, sales and merch orders.')] if i == 'access' else [('STEP 1', 'We set up the Palace', 'Rooms, nights, stages and the guest list the Palace already has.'),
                 ('STEP 2', 'The team gets invites', 'Gabby and each teammate sign in and pick their own look.'),
                 ('STEP 3', 'The QR goes up', 'Door, tables and stage. Every scan lands on the Palace list.')]
        for k, (a, b, c) in enumerate(steps):
            card = Image.new('RGB', (820, 262), CREAM); cd = ImageDraw.Draw(card)
            cd.text((44, 30), a, font=F(OSW, 34), fill=RED)
            cd.text((44, 78), b, font=F(RYE, 50), fill=DEEP)
            cf, cl = fit_text(cd, c, INTER, 30, 740, 2, 24)
            yy = 150
            for l in cl: cd.text((44, yy), l, font=cf, fill=(80, 50, 40)); yy += int(cf.size * 1.3)
            shadow_card(im, card, (1380 - 410, 105 + k * 300), border=GOLD)
        text_col(im, s, w=700); return im
    text_col(im, s); return im


for n, s in enumerate(S):
    out = 'slides/%02d_%s.png' % (n + 1, s['id'])
    build(s).save(out); print(out)
