"""
Product packaging labels for the store: one EcoTrivia label per real product, in the pack it really comes in.

    virtual-store-3d/.venv/bin/python virtual-store-3d/scripts/make_labels.py [--api http://localhost:8080/api]

For each category below, reads the live products, decides the pack from the name (soil bag, stand-up pouch,
bottle, spray, box, cocopeat block, carton) and draws its front label: EcoTrivia logo, product name, pack size,
the product's photo. Writes assets/labels/<category>_<n>.png sheets + assets/labels/labels.json for build_store.py.
Packaging is modelled on how garden-care products are usually sold; the artwork is our own.
"""
import json
import math
import os
import re

from PIL import Image, ImageDraw

from make_packets import API, CREAM, LOGO, ROOT, fit_lines, font, photo, products

OUT = os.path.join(ROOT, 'assets', 'labels')
CATEGORIES = ['potting-mix-fertilizers', 'garden-tools', 'watering-tools', 'pest-control', 'garden-decor', 'tiger-lily-bulbs', 'indoor-plants', 'low-light-plants', 'xl-plants', 'cacti-succulents', 'hanging-plants', 'fruit-plants', 'shop-by-location']
PLANT_CATS = ('indoor-plants', 'low-light-plants', 'xl-plants', 'cacti-succulents', 'hanging-plants', 'fruit-plants', 'shop-by-location')
W, H = 512, 768
CELL_W, CELL_H = 256, 384
COLS, ROWS = 8, 5
# Pack colours, picked in turn so neighbours differ
PALETTE = [(38, 92, 56), (120, 74, 38), (176, 82, 44), (22, 108, 108), (190, 140, 28), (104, 48, 86),
           (34, 60, 100), (96, 110, 36), (60, 124, 160), (150, 42, 42)]
SIZE = re.compile(r'[-(]?\s*(\d+(?:\.\d+)?)\s*(kg|kgs|gm|grm|g|ml|liter|litre|l)\b\)?', re.I)
UNITS = {'kg': 'kg', 'kgs': 'kg', 'gm': 'g', 'grm': 'g', 'g': 'g', 'ml': 'ml', 'liter': 'L', 'litre': 'L', 'l': 'L'}
MEDIA = ('soil', 'mix', 'manure', 'vermicompost', 'peat', 'husk', 'leca', 'moss', 'perlite', 'featherlite', 'cocopeat')


def size_of(name):
    m = SIZE.search(name)
    return f'{m.group(1)} {UNITS[m.group(2).lower()]}' if m else ''


def clean(name):
    n = re.sub(r'\(\s*\d+\s*x\s*\d+\s*\w*\s*\)', '', name, flags=re.I)  # "(2 x 20g)": the pack size says enough
    n = SIZE.sub('', n)
    n = re.sub(r'\s*[-(]\s*$', '', n.replace('()', '')).strip(' -')
    return re.sub(r'\s{2,}', ' ', n)


def form(name):
    n = name.lower()
    small = re.search(r'\b(1|250|200|500|50)\s*(kg|g|gm|grm)\b', n)
    if 'compost bin' in n:
        return 'carton'
    if 'spray' in n:
        return 'spray'
    if 'cocopeat block' in n:
        return 'block'
    if re.search(r'\btab\b|stick|coins|rooting hormone', n):
        return 'box'
    if 'leca' in n:
        return 'bag'
    if re.search(r'\d\s*(ml|liter|litre)\b', n) or any(k in n for k in ('liquid', 'shampoo', 'enzyboost', 'lucky bamboo')):
        return 'bottle'
    if any(k in n for k in MEDIA) and not small and n != 'moss':
        return 'bag'
    return 'pouch'


LONG = ('long handle', 'pole saw', 'harvester', 'harvest blade', 'snake catcher', 'support sticks', 'lopper', 'tree pruner')
BIG_CARD = ('hedge shear', 'saw', 'wavy shear')


def tool_form(name):
    """How a garden tool is sold: hand tools on hanging cards (shears and saws on big ones), long tools
    standing with a hang tag, kits in boxes, mowers in big cartons."""
    n = name.lower()
    if 'mower' in n:
        return 'mower'
    if any(k in n for k in ('kit', 'set', 'grow light')) and 'harvester' not in n:
        return 'kit'
    if any(k in n for k in LONG):
        return 'long'
    if any(k in n for k in BIG_CARD):
        return 'bigcard'
    return 'card'


def tool_kind(name):
    """Which long-tool shape to model."""
    n = name.lower()
    for k, kind in (('rake', 'rake'), ('pole saw', 'polesaw'), ('harvest', 'harvester'), ('snake', 'snake'),
                    ('sticks', 'sticks'), ('lopper', 'lopper'), ('tree pruner', 'polepruner')):
        if k in n:
            return kind
    return ''


def tool_model(name):
    """Which free mint.gg model shows a garden tool as itself ('' = no close match, so it stays boxed)."""
    n = name.lower()
    if 'kit' in n or 'set' in n:
        return ''
    rules = [('hedge shear', 'hedge'), ('wavy shear', 'hedge'), ('lopper', 'lopper'), ('rake with long', 'bowrake'),
             ('electric lawn mower', 'mower'), ('cutter head', ''), ('sickle', 'sickle'), ('transplanter', 'transplanter'),
             ('trowel', 'trowel'), ('cultivator', 'cultivator'), ('hand rake', 'cultivator'),
             ('pruner', 'pruner'), ('clipper', 'pruner'), ('snipper', 'pruner'), ('cutter- d', 'pruner')]
    for k, m in rules:
        if k in n and not (k == 'pruner' and 'tree pruner' in n):  # (a '' rule keeps a lookalike boxed)
            return m
    return ''


def pest_form(name):
    """How a pest-control product is sold: trigger spray bottle, small amber bottle (concentrates, neem oil),
    squeeze tube, gel syringes in a box, stand-up pouch of granules, or a trap shown as itself."""
    n = name.lower()
    if 'insect trap' in n or 'fly killer' in n:
        return 'p_solartrap'
    if 'trap cage' in n or 'mouse trap' in n:
        return 'p_cage'
    if 'granules' in n:
        return 'p_pouch'
    if 'spray' in n:
        return 'p_spray'
    if 'gel' in n:
        return 'p_tube' if re.search(r'\d\s*ml', n) else 'p_box'
    return 'p_bottle'


def decor_form(name):
    """How a garden-decor product is shown: barbecue grills and swings as themselves, pebbles in a pouch with a
    dish of them in front, the shade net as a roll, the inflatable pool in its box."""
    n = name.lower()
    rules = [('barrel', 'grill_barrel'), ('briefcase', 'grill_briefcase'), ('portable', 'grill_portable'),
             ('barbecue', 'grill_kettle'), ('hammock', 'hammock'), ('double person', 'swing_double'),
             ('rope swing', 'swing_rope'), ('swing', 'swing_soft'), ('pebbles', 'pebbles'), ('shade net', 'net'),
             ('pool', 'poolbox')]
    for k, f in rules:
        if k in n:
            return 'd_' + f
    return 'd_poolbox'


def bulb_form(name):
    """Which kind of bulb a variety is (its shape and skin in the tray): flat gladiolus corms, scaly lily bulbs,
    big papery amaryllis bulbs, pointed daffodil bulbs, small iris bulbs, ranunculus claws, canna rhizomes,
    or bare-root crowns (hosta, daylily, foxtail)."""
    n = name.lower()
    rules = [('gladiolus', 'corm'), ('amaryllis', 'big'), ('belladonna', 'big'), ('daffodil', 'pointed'),
             ('narcissus', 'pointed'), ('iris', 'small'), ('ranunculus', 'claw'), ('canna', 'rhizome'),
             ('calla', 'tuber'), ('hosta', 'roots'), ('daily lily', 'roots'), ('foxtail', 'roots'),
             ('fritillaria', 'scaly'), ('lilium', 'scaly')]
    for k, f in rules:
        if k in n:
            return 'b_' + f
    return 'b_scaly'


def water_form(name):
    """Which 3D model a watering product gets (they are shown as themselves, not boxed)."""
    n = name.lower()
    rules = [('knapsack', 'knapsack'), ('shoulder', 'shoulder'), ('battery sprayer', 'battery'), ('foam', 'foam'),
             ('compression', 'pump5'), ('pressure spray pump 1', 'pump1'), ('pressure spray pump', 'pump2'),
             ('metallic mister', 'mister'), ('mistio', 'mistio'), ('trigger spray bottle', 'trigger_bottle'),
             ('telescopic bottle', 'tele_bottle'), ('spray gun', 'gun'), ('9 pattern', 'gun'), ('brass nozzle', 'brass'),
             ('nozzle', 'nozzle'), ('quick connector', 'connector'), ('wand', 'wand'), ('oscillating', 'osc'),
             ('3-arm', 'rotary'), ('3 arm', 'rotary'), ('impulse', 'impulse'), ('sprinkler stand', 'stand'), ('timer', 'timer'),
             ('in display', 'stake_display'), ('pack of 3', 'stakes3'), ('pack of 2', 'stakes2'), ('watermatic', 'stake'),
             ('blumat', 'blumat'), ('spikes', 'spikes'), ('sustee', 'meter'), ('hose reel', 'reel'), ('hose holder', 'holder'),
             ('drip', 'drip'), ('pipe', 'hose'), ('hose', 'hose'), ('pitcher', 'pitcher'),
             ('ripples', 'can_big'), ('magnum', 'can_big'), ('5 litre', 'can_big'), ('watering can', 'can_deco')]
    for k, f in rules:
        if k in n:
            return 'w_' + f
    return 'w_nozzle'


TAG_W, TAG_H = 512, 192        # drawn size of a shelf-edge tag
TAG_CELL = (256, 96)


def shelf_tag(p):
    """A cream shelf-edge tag: green band with the EcoTrivia mark, then the product name."""
    im = Image.new('RGB', (TAG_W, TAG_H), CREAM)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 150, TAG_H), fill=(38, 92, 56))
    mark = Image.open(os.path.join(os.path.dirname(LOGO), 'brand', 'logo-mark.png')).convert('RGBA').resize((118, 118), Image.LANCZOS)
    im.paste(mark, (16, (TAG_H - 118) // 2), mark)
    f, lines = fit_lines(d, p['name'], 'Trebuchet MS Bold.ttf', TAG_W - 150 - 30, TAG_H - 30, range(42, 22, -2))
    lh = f.size * 1.1
    y = (TAG_H - lh * len(lines)) / 2
    for l in lines:
        d.text((168, y), l, font=f, fill=(30, 45, 28))
        y += lh
    d.rectangle((0, 0, TAG_W - 1, TAG_H - 1), outline=(38, 92, 56), width=4)
    return im


def group(name, f):
    if f.startswith('p_'):
        return 'PEST CONTROL'
    if f.startswith('d_'):
        return 'GARDEN DECOR'
    if f.startswith('b_'):
        return 'FLOWER BULBS'
    if f == 'pl':
        return 'PLANTS'
    if f in ('card', 'bigcard', 'long', 'kit', 'mower'):
        return 'GARDEN TOOLS'
    n = name.lower()
    if f == 'bag' or f == 'block' or any(k in n for k in MEDIA):
        return 'GROWING MEDIA'
    if any(k in n for k in ('shampoo', 'crystals', 'hormone', 'bin')):
        return 'PLANT CARE'
    return 'PLANT FOOD'


def label(p, colour, f):
    im = Image.new('RGB', (W, H), colour)
    d = ImageDraw.Draw(im)
    dark = tuple(int(c * 0.55) for c in colour)
    # Logo on a cream badge
    lw = 300
    lg = Image.open(LOGO).convert('RGBA')
    lg = lg.resize((lw, round(lg.height * lw / lg.width)), Image.LANCZOS)
    d.rounded_rectangle(((W - lw) // 2 - 18, 14, (W + lw) // 2 + 18, 14 + lg.height + 8), 40, fill=CREAM)
    im.paste(lg, ((W - lw) // 2, 18), lg)
    # Group line, then the name, big
    gy = 14 + lg.height + 22
    gf = font('Trebuchet MS Bold.ttf', 26)
    g = group(p['name'], f)
    d.text(((W - d.textlength(g, font=gf)) / 2, gy), g, font=gf, fill=CREAM)
    name = clean(p['name'])
    ny, nh = gy + 40, 150
    nf, lines = fit_lines(d, name, 'Trebuchet MS Bold.ttf', W - 56, nh, range(64, 26, -2))
    lh = nf.size * 1.1
    y = ny + (nh - lh * len(lines)) / 2
    for l in lines:
        d.text(((W - d.textlength(l, font=nf)) / 2, y), l, font=nf, fill=(255, 255, 255))
        y += lh
    # Product photo in a round window
    r, cx, cy = 150, W // 2, ny + nh + 168
    d.ellipse((cx - r - 10, cy - r - 10, cx + r + 10, cy + r + 10), fill=CREAM)
    pic = photo(p)
    if pic is not None:
        side = 2 * r
        w, h = pic.size
        s = min(w, h)
        pic = pic.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2)).resize((side, side), Image.LANCZOS)
        mask = Image.new('L', (side, side), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, side - 1, side - 1), fill=255)
        im.paste(pic, (cx - r, cy - r), mask)
    # Pack size badge
    size = size_of(p['name'])
    if size:
        sf = font('Trebuchet MS Bold.ttf', 34)
        tw = d.textlength(size, font=sf)
        bx, by = W - 34 - tw, cy + r - 40
        d.rounded_rectangle((bx - 18, by - 8, bx + tw + 18, by + 44), 24, fill=(255, 214, 64), outline=dark, width=3)
        d.text((bx, by), size, font=sf, fill=(40, 30, 10))
    # Foot band with the line
    d.rectangle((0, H - 58, W, H), fill=dark)
    ff = font('Trebuchet MS Bold.ttf', 24)
    t = 'Grow  •  Decorate  •  Breathe'
    d.text(((W - d.textlength(t, font=ff)) / 2, H - 44), t, font=ff, fill=CREAM)
    return im


def main():
    os.makedirs(OUT, exist_ok=True)
    manifest = {'cell': [CELL_W, CELL_H], 'grid': [COLS, ROWS], 'categories': {}}
    for slug in CATEGORIES:
        items = products(slug)
        if slug == 'watering-tools':  # shown as real 3D items with a shelf tag each
            tw, th = TAG_CELL
            rows = math.ceil(len(items) / COLS)
            sheet = Image.new('RGB', (COLS * tw, rows * th), CREAM)
            entries = []
            for i, p in enumerate(items):
                col, row = i % COLS, i // COLS
                sheet.paste(shelf_tag(p).resize(TAG_CELL, Image.LANCZOS), (col * tw, row * th))
                entries.append({'slug': p['slug'], 'name': p['name'], 'form': water_form(p['name']),
                                'sheet': f'{slug}_tags', 'col': col, 'row': row})
            sheet.save(os.path.join(OUT, f'{slug}_tags.png'))
            manifest['categories'][slug] = {'products': entries, 'tags': True, 'cell': list(TAG_CELL),
                                            'sheets': {f'{slug}_tags': list(sheet.size)}}
            for e in entries:
                print(f"  {e['form']:16} {e['name']}")
            continue
        entries, sheets = [], []
        tags = None
        if slug in ('garden-tools', 'pest-control', 'garden-decor') + PLANT_CATS:  # things shown as themselves get a shelf tag
            tw, th = TAG_CELL
            tags = Image.new('RGB', (COLS * tw, math.ceil(len(items) / COLS) * th), CREAM)
        for i, p in enumerate(items):
            page, k = divmod(i, COLS * ROWS)
            if page == len(sheets):
                rows = min(ROWS, math.ceil((len(items) - page * COLS * ROWS) / COLS))
                sheets.append(Image.new('RGB', (COLS * CELL_W, rows * CELL_H), CREAM))
            colour = PALETTE[i % len(PALETTE)]
            f = (tool_form(p['name']) if slug == 'garden-tools' else pest_form(p['name']) if slug == 'pest-control'
                 else decor_form(p['name']) if slug == 'garden-decor' else bulb_form(p['name']) if slug == 'tiger-lily-bulbs'
                 else 'pl' if slug in PLANT_CATS else form(p['name']))
            img = label(p, colour, f)
            if i == 0:
                img.save(os.path.join(OUT, 'sample.png'))
            col, row = k % COLS, k // COLS
            sheets[page].paste(img.resize((CELL_W, CELL_H), Image.LANCZOS), (col * CELL_W, row * CELL_H))
            entries.append({'slug': p['slug'], 'name': p['name'], 'form': f, 'kind': tool_kind(p['name']) if f == 'long' else '',
                            'colour': [c / 255 for c in colour],
                            'sheet': f'{slug}_{page}', 'col': col, 'row': row})
            if tags is not None:
                tw, th = TAG_CELL
                tags.paste(shelf_tag(p).resize(TAG_CELL, Image.LANCZOS), ((i % COLS) * tw, (i // COLS) * th))
                entries[-1].update(model=tool_model(p['name']) if slug == 'garden-tools' else '', tag=[i % COLS, i // COLS])
        if tags is not None:
            tags.save(os.path.join(OUT, f'{slug}_tags.png'))
        for n, s in enumerate(sheets):
            s.save(os.path.join(OUT, f'{slug}_{n}.png'))
        manifest['categories'][slug] = {'products': entries, 'sheets': {f'{slug}_{n}': list(s.size) for n, s in enumerate(sheets)}}
        if tags is not None:
            manifest['categories'][slug].update(tag_sheet=[f'{slug}_tags', *tags.size], tag_cell=list(TAG_CELL))
        counts = {}
        for e in entries:
            counts[e['form']] = counts.get(e['form'], 0) + 1
        print(slug, len(items), counts)
        for e in entries:
            print(f"  {e['form']:7} {e.get('model', ''):12} {e['name']}")
    json.dump(manifest, open(os.path.join(OUT, 'labels.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
