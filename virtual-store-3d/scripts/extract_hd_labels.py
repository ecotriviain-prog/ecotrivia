"""Save the full-size product and label pictures of the desktop model as separate files for phones.

Phones load the lighter model (store_mobile), whose pictures are half size: packet and price-tag
printing blurs when you stand at a table. The website swaps in the full-size picture of the tables
you're near (and back again as you walk away), so only a few are ever in memory.

Writes apps/frontend/public/store3d/hd/<picture name>.webp and hd/index.json.
Run after every export:  python3 virtual-store-3d/scripts/extract_hd_labels.py
"""
import json
import os
import struct

STORE = os.path.join(os.path.dirname(__file__), '..', '..', 'apps', 'frontend', 'public', 'store3d')
OUT = os.path.join(STORE, 'hd')
MIN_SIDE = 1408           # the product atlases and tag sheets; everything else is a plant/material texture
SKIP_PREFIX = ('Lightmap', 'FloorBaked')  # baked light and the floor: soft by nature, and seen everywhere


def read_glb(base):
    meta = json.load(open(os.path.join(STORE, base + '.json')))
    parts = meta.get('parts') or [base + '.glb']
    raw = b''.join(open(os.path.join(STORE, p), 'rb').read() for p in parts)
    n = struct.unpack('<I', raw[12:16])[0]
    gltf = json.loads(raw[20:20 + n])
    at = 20 + n
    length = struct.unpack('<I', raw[at:at + 4])[0]
    return meta, gltf, raw[at + 8:at + 8 + length]


def webp_size(d):
    kind = d[12:16]
    if kind == b'VP8X':
        return 1 + int.from_bytes(d[24:27], 'little'), 1 + int.from_bytes(d[27:30], 'little')
    if kind == b'VP8 ':
        return struct.unpack('<H', d[26:28])[0] & 0x3FFF, struct.unpack('<H', d[28:30])[0] & 0x3FFF
    if kind == b'VP8L':
        x = struct.unpack('<I', d[21:25])[0]
        return (x & 0x3FFF) + 1, ((x >> 14) & 0x3FFF) + 1
    return 0, 0


def main():
    meta, gltf, blob = read_glb('store')
    mobile = json.load(open(os.path.join(STORE, 'store_mobile.json')))
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):
        os.remove(os.path.join(OUT, old))
    names, total = [], 0
    for image in gltf['images']:
        name = image.get('name') or ''
        if not name or name.startswith(SKIP_PREFIX) or image.get('mimeType') != 'image/webp':
            continue
        view = gltf['bufferViews'][image['bufferView']]
        start = view.get('byteOffset', 0)
        data = blob[start:start + view['byteLength']]
        if max(webp_size(data)) < MIN_SIDE:
            continue
        with open(os.path.join(OUT, name + '.webp'), 'wb') as f:
            f.write(data)
        names.append(name)
        total += len(data)
    # Tied to the phone model's export: a new export gets new pictures (and browsers fetch them afresh).
    json.dump({'version': mobile.get('version'), 'images': sorted(names)}, open(os.path.join(OUT, 'index.json'), 'w'))
    print(f'{len(names)} pictures, {total / 1048576:.1f} MB -> {os.path.relpath(OUT)}')


if __name__ == '__main__':
    main()
