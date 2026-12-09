"""Cut a big GLB into parts the host will serve (Cloudflare refuses any file over 25 MiB).

The website reads `parts` from the model's .json, downloads them and joins them back into the GLB.
Run on its own:  python3 split_glb.py apps/frontend/public/store3d/store
"""
import glob
import json
import os
import sys

PART = 20 * 1024 * 1024   # well under the 25 MiB limit


def split(base):
    """base = path without extension: reads <base>.glb, writes <base>.<n>.bin parts, records them in <base>.json."""
    glb, meta = base + '.glb', base + '.json'
    for old in glob.glob(glob.escape(base) + '.*.bin'):
        os.remove(old)
    data = json.load(open(meta))
    size = os.path.getsize(glb)
    if size <= PART:
        data.pop('parts', None)
        data.pop('bytes', None)
    else:
        raw = open(glb, 'rb').read()
        name = os.path.basename(base)
        data['parts'] = []
        for i in range(0, size, PART):
            part = f'{name}.{i // PART}.bin'
            with open(os.path.join(os.path.dirname(glb), part), 'wb') as f:
                f.write(raw[i:i + PART])
            data['parts'].append(part)
        data['bytes'] = size
        os.remove(glb)
    with open(meta, 'w') as f:
        json.dump(data, f, indent=1)
    print('SPLIT', base, data.get('parts', 'one file'))


if __name__ == '__main__':
    for b in sys.argv[1:]:
        split(b)
