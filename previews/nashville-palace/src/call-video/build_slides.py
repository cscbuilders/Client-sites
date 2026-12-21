# Builds the 1920x1080 slides for the Nashville Palace partnership call video.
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
URL = 'https://previews.centerstagehq.app/nashville-palace/'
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
    d.text((140, 13), 'previews.centerstagehq.app/nashville-palace', font=F(INTER, 18), fill=(90, 80, 70))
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


def build(s):
    i = s['id']
    if i == 'title':
        im = bg(); d = ImageDraw.Draw(im)
        lg = logo('img/palace.png', 560); im.paste(lg, ((W - lg.width) // 2, 120), lg)
        hf = F(RYE, 96); t = 'Nashville Palace partnership'
        d.text(((W - d.textlength(t, font=hf)) // 2, 640), t, font=hf, fill=CREAM)
        kf = F(OSW, 40); t = 'WITH CENTER STAGE HQ'
        d.text(((W - d.textlength(t, font=kf)) // 2, 790), t, font=kf, fill=GOLD)
        d.line((W // 2 - 200, 770, W // 2 + 200, 770), fill=GOLD, width=3)
        return im
    if i == 'since':
        im = photo_full('img/palace-1977-wide.jpg', .35); text_col(im, s, w=700); return im
    if i == 'gap':
        im = photo_full('img/ph_pal.jpg', .5); text_col(im, s, w=700); return im
    im = bg(); corner_logo(im)
    if i == 'page':
        right_card(im, browser(shot('cap/header.jpg', (0, 20, 1464, 800), 980, 740)))
    elif i == 'merch':
        right_card(im, browser(shot('cap/merch.jpg', (200, 24, 1250, 780), 980, 760)))
    elif i == 'instock':
        card = browser(shot('cap/instock.jpg', (200, 20, 1000, 440), 980, 700))
        right_card(im, card)
        d = ImageDraw.Draw(im); pf = F(OSW, 30); t = 'IN STOCK · SHIPS FROM THE PALACE'
        tw = d.textlength(t, font=pf); y = 560 - card.height // 2 - 80
        d.rounded_rectangle((1380 - tw // 2 - 26, y, 1380 + tw // 2 + 26, y + 52), 26, fill=RED)
        d.text((1380 - tw // 2, y + 6), t, font=pf, fill=CREAM)
    elif i == 'studio':
        right_card(im, browser(shot('cap/studio.jpg', (200, 20, 1230, 660), 980, 760)))
    elif i == 'menu':
        right_card(im, browser(shot('cap/events_menu.jpg', (190, 380, 1270, 823), 980, 760)))
    elif i == 'week':
        right_card(im, browser(shot('cap/events_menu.jpg', (190, 20, 1270, 300), 980, 760)))
    elif i in ('door', 'table'):
        d = ImageDraw.Draw(im)
        q = qr(500); shadow_card(im, q, (1100, 230), radius=28, border=GOLD)
        cap = 'Scan to get in' if i == 'door' else 'Scan to order, shop and follow'
        cf = F(OSW, 44); d.text((1100 + (500 - d.textlength(cap.upper(), font=cf)) // 2, 770), cap.upper(), font=cf, fill=GOLD)
        if i == 'door':
            for k, (n, t) in enumerate([('1', 'Guest walks up'), ('2', 'Scans the code'), ('3', 'On the guest list')]):
                y = 860 + 0 * k
            sf = F(INTER, 30); t = 'Still free to get in'
            d.text((1100 + (500 - d.textlength(t, font=sf)) // 2, 835), t, font=sf, fill=CREAM)
        else:
            sf = F(INTER, 26); t = 'previews.centerstagehq.app/nashville-palace'
            d.text((1100 + (500 - d.textlength(t, font=sf)) // 2, 835), t, font=sf, fill=CREAM)
    elif i == 'calc':
        right_card(im, browser(shot('cap/calc.jpg', (200, 60, 1250, 560), 980, 760)))
    elif i == 'group':
        d = ImageDraw.Draw(im)
        tile = 220; gap = 26; x0 = 1340 - (4 * tile + 3 * gap) // 2; y0 = 300
        names = ['palace_circle', 'scoreboard', 'docs', 'bootleggers', 'barometer', 'tiki', 'whiskeybent', 'donelson']
        for k, n in enumerate(names):
            x = x0 + (k % 4) * (tile + gap); y = y0 + (k // 4) * (tile + gap)
            d.rounded_rectangle((x, y, x + tile, y + tile), 20, fill=(40, 12, 16), outline=GOLD if n == 'palace_circle' else (95, 55, 45), width=4 if n == 'palace_circle' else 2)
            lg = logo('img/%s.png' % n, tile - 40); im.paste(lg, (x + (tile - lg.width) // 2, y + (tile - lg.height) // 2), lg)
        cb = Image.new('RGB', (520, 200), CREAM)
        lg = logo('img/chg.png', 470); cb.paste(lg, ((520 - lg.width) // 2, (200 - lg.height) // 2), lg)
        shadow_card(im, cb, (1340 - 260, 50), border=GOLD)
        t = 'STARTS AT THE NASHVILLE PALACE'; tf = F(OSW, 34)
        d.text((1340 - d.textlength(t, font=tf) // 2, y0 + 2 * tile + gap + 40), t, font=tf, fill=GOLD)
    elif i == 'next':
        d = ImageDraw.Draw(im)
        card = Image.new('RGB', (720, 560), CREAM); cd = ImageDraw.Draw(card)
        cd.text((50, 40), 'FREE 30-DAY TEST', font=F(OSW, 54), fill=RED)
        for k, t in enumerate(['One venue: the Palace', 'Real numbers from your guests', 'Page, menus, merch and door scan', 'Pick a day in January to start']):
            cd.ellipse((52, 160 + k * 90, 80, 188 + k * 90), fill=GOLD)
            cd.text((104, 152 + k * 90), t, font=F(INTERB, 36), fill=DEEP)
        right_card(im, card)
    text_col(im, s)
    return im


for n, s in enumerate(S):
    out = 'slides/%02d_%s.png' % (n + 1, s['id'])
    build(s).save(out); print(out)
