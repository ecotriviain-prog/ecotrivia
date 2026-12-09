"""
Seed packets for the store: one EcoTrivia packet per real seed product, packed into texture sheets.

    virtual-store-3d/.venv/bin/python virtual-store-3d/scripts/make_packets.py [--api http://localhost:8080/api]

(.venv: `python3 -m venv virtual-store-3d/.venv && virtual-store-3d/.venv/bin/pip install pillow`)

Reads the live seed products from the API (name + first photo, already licensed and credited on /photo-credits),
draws each packet front (EcoTrivia logo, product photo, seed name, category band) and writes
assets/packets/<kind>_<page>.png sheets plus assets/packets/packets.json, which build_store.py reads.
"""
import io
import json
import math
import os
import sys
import urllib.request

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.join(ROOT, 'assets', 'packets')
PHOTOS = os.path.join(OUT, 'photos')
LOGO = os.path.normpath(os.path.join(ROOT, '..', 'apps', 'frontend', 'public', 'logo.png'))
FONTS = '/System/Library/Fonts/Supplemental/'
API = sys.argv[sys.argv.index('--api') + 1] if '--api' in sys.argv else 'http://localhost:8080/api'

# Category slug → kind used by build_store.py, the band colour and the label under the name
KINDS = {
    'flower-seeds': ('flower', (176, 49, 94), 'FLOWER SEEDS'),
    'vegetable-seeds': ('vegetable', (46, 107, 47), 'VEGETABLE SEEDS'),
    'herb-seeds': ('herb', (94, 122, 42), 'HERB SEEDS'),
    'fruit-seeds': ('fruit', (214, 106, 28), 'FRUIT SEEDS'),
    'tree-grass-seeds': ('tree', (107, 74, 43), 'TREE & GRASS SEEDS'),
}
W, H = 512, 768                 # drawn size of one packet front
CELL_W, CELL_H = 256, 384       # size in the sheet
COLS, ROWS = 8, 5               # 2048 x 1920 per sheet, 40 packets
CREAM = (247, 241, 226)
INK = (34, 52, 30)


def get_json(url):
    with urllib.request.urlopen(url, timeout=120) as r:
        return json.load(r)


def products(slug):
    items, page = [], 1
    while True:
        d = get_json(f'{API}/products?category={slug}&pageSize=100&page={page}')
        items += d['items']
        if len(d['items']) < 100:
            return items
        page += 1


def photo(p):
    path = os.path.join(PHOTOS, f"{p['slug']}.webp")
    if not os.path.exists(path):
        ph = (p.get('photos') or [None])[0]
        if not ph:
            return None
        url = min(ph['variants'], key=lambda v: abs(v['width'] - 400))['url']
        with urllib.request.urlopen(url, timeout=120) as r:
            open(path, 'wb').write(r.read())
    return Image.open(path).convert('RGB')


def font(name, size):
    return ImageFont.truetype(FONTS + name, size)


def fit_lines(draw, text, name, max_w, max_h, sizes):
    """Largest size at which the text fits max_w x max_h in at most two lines."""
    for size in sizes:
        f = font(name, size)
        words, lines, cur = text.split(), [], ''
        for w in words:
            t = (cur + ' ' + w).strip()
            if draw.textlength(t, font=f) <= max_w:
                cur = t
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
        lines = [l for l in lines if l]
        if len(lines) <= 2 and size * 1.12 * len(lines) <= max_h and all(draw.textlength(l, font=f) <= max_w for l in lines):
            return f, lines
    return f, lines[:2]


def packet(p, colour, label, logo):
    im = Image.new('RGB', (W, H), CREAM)
    d = ImageDraw.Draw(im)
    dark = tuple(int(c * 0.6) for c in colour)
    # Logo across the top
    lw = 330
    lg = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    im.paste(lg, ((W - lw) // 2, 14), lg)
    # Product photo in a rounded frame
    top, side = 182, 396
    x0 = (W - side) // 2
    d.rounded_rectangle((x0 - 8, top - 8, x0 + side + 8, top + side + 8), 26, fill=colour)
    pic = photo(p)
    if pic is not None:
        pic = ImageOps.fit(pic, (side, side), Image.LANCZOS)
        mask = Image.new('L', (side, side), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, side - 1, side - 1), 20, fill=255)
        im.paste(pic, (x0, top), mask)
    # Name on the colour band
    band = top + side + 20
    d.rectangle((0, band, W, H - 62), fill=colour)
    name = p['name']
    for tail in (' Seeds', ' seeds', ' Bulbs'):
        name = name.replace(tail, '')
    f, lines = fit_lines(d, name, 'Trebuchet MS Bold.ttf', W - 48, H - 62 - band - 10, range(58, 26, -2))
    lh = f.size * 1.12
    y = band + ((H - 62 - band) - lh * len(lines)) / 2
    for l in lines:
        d.text(((W - d.textlength(l, font=f)) / 2, y), l, font=f, fill=(255, 255, 255))
        y += lh
    # Kind label and a little leaf on the cream foot
    lf = font('Trebuchet MS Bold.ttf', 30)
    tw = d.textlength(label, font=lf)
    d.text(((W - tw) / 2 + 16, H - 50), label, font=lf, fill=dark)
    lx, ly = (W - tw) / 2 - 18, H - 33
    d.ellipse((lx - 14, ly - 8, lx + 14, ly + 8), fill=(76, 160, 40))
    d.line((lx - 14, ly + 6, lx + 12, ly - 5), fill=CREAM, width=2)
    d.rectangle((0, 0, W - 1, H - 1), outline=dark, width=3)
    return im


def main():
    os.makedirs(PHOTOS, exist_ok=True)
    logo = Image.open(LOGO).convert('RGBA')
    manifest = {'cell': [CELL_W, CELL_H], 'grid': [COLS, ROWS], 'kinds': {}}
    for slug, (kind, colour, label) in KINDS.items():
        items = products(slug)
        entries, sheets = [], []
        for i, p in enumerate(items):
            page, k = divmod(i, COLS * ROWS)
            if page == len(sheets):
                left = len(items) - page * COLS * ROWS
                rows = min(ROWS, math.ceil(left / COLS))
                sheets.append(Image.new('RGB', (COLS * CELL_W, rows * CELL_H), CREAM))
            col, row = k % COLS, k // COLS
            img = packet(p, colour, label, logo).resize((CELL_W, CELL_H), Image.LANCZOS)
            sheets[page].paste(img, (col * CELL_W, row * CELL_H))
            entries.append({'slug': p['slug'], 'name': p['name'], 'sheet': f'{kind}_{page}', 'col': col, 'row': row})
        for n, s in enumerate(sheets):
            s.save(os.path.join(OUT, f'{kind}_{n}.png'))
        manifest['kinds'][kind] = {'packets': entries, 'sheets': {f'{kind}_{n}': list(s.size) for n, s in enumerate(sheets)}}
        print(f'{kind}: {len(items)} packets, {len(sheets)} sheet(s)')
    json.dump(manifest, open(os.path.join(OUT, 'packets.json'), 'w'), indent=1)
    # One full-size sample to check by eye
    packet(items[0], colour, label, logo).save(os.path.join(OUT, 'sample.png'))


if __name__ == '__main__':
    main()
