"""
Downloads the free (CC0) Poly Haven models, textures and light capture the virtual store is built from.

    python3 virtual-store-3d/scripts/fetch_assets.py

Everything lands in virtual-store-3d/assets/ (not in Git). Already-downloaded files are skipped.
Poly Haven assets are CC0: free for any use, no credit required (credit given anyway in the README).
"""
import json
import os
import sys
import urllib.request

ROOT = os.path.join(os.path.dirname(__file__), '..', 'assets')
UA = {'User-Agent': 'ecotrivia-store-builder'}

MODELS = [
    # Plants
    'potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'pachira_aquatica_01',
    'calathea_orbifolia_01', 'anthurium_botany_01', 'fern_02', 'periwinkle_plant',
    'flower_gazania', 'flower_ursinia', 'shrub_01',
    # Pots and props
    'planter_pot_clay', 'ceramic_pot', 'pot_enamel_01', 'hanging_industrial_lamp',
    'watering_can_metal_01', 'wicker_basket_01', 'wooden_crate_01',
    # Outside
    'island_tree_02', 'tree_small_02', 'shrub_02',
    # Seating corner
    'mid_century_lounge_chair',
    # Category tables
    'cheiridopsis_succulent', 'crystalline_iceplant', 'othonna_cerarioides', 'planter_box_01', 'planter_box_02',
    'wicker_basket_02', 'garden_hose_wall_mounted_01', 'pine_sapling_small', 'grass_medium_02',
    # Seedling trays (real photo-scanned tray)
    'seeding_tray_01',
    # Water garden: scanned rocks and boulders, moss
    'rock_07', 'rock_09', 'boulder_01', 'namaqualand_boulder_02', 'namaqualand_boulder_03', 'namaqualand_boulder_05',
    'coast_rocks_05', 'moss_01',
]
TEXTURES = ['marble_tiles', 'brown_floor_tiles', 'oak_veneer_01', 'wood_planks', 'forest_leaves_02']
HDRIS = ['abandoned_greenhouse']
MODEL_RES = '1k'
TEXTURE_RES = '2k'
HDRI_RES = '2k'


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
        return r.read()


def save(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = get(url)
    with open(path, 'wb') as f:
        f.write(data)
    print(f'  {os.path.relpath(path, ROOT)}  {len(data) // 1024} KB')


def files(asset):
    return json.loads(get(f'https://api.polyhaven.com/files/{asset}'))


def fetch_model(asset):
    gl = files(asset)['gltf'][MODEL_RES]['gltf']
    folder = os.path.join(ROOT, 'models', asset)
    save(gl['url'], os.path.join(folder, os.path.basename(gl['url'])))
    for rel, inc in gl.get('include', {}).items():
        save(inc['url'], os.path.join(folder, rel))


def fetch_texture(asset):
    f = files(asset)
    folder = os.path.join(ROOT, 'textures', asset)
    for kind, name in [('Diffuse', 'diff'), ('nor_gl', 'nor_gl'), ('Rough', 'rough'), ('AO', 'ao')]:
        if kind in f and TEXTURE_RES in f[kind]:
            save(f[kind][TEXTURE_RES]['jpg']['url'], os.path.join(folder, f'{name}.jpg'))


def fetch_hdri(asset):
    url = files(asset)['hdri'][HDRI_RES]['hdr']['url']
    save(url, os.path.join(ROOT, 'hdri', f'{asset}.hdr'))


if __name__ == '__main__':
    only = set(sys.argv[1:])
    for kind, names, fn in [('models', MODELS, fetch_model), ('textures', TEXTURES, fetch_texture), ('hdri', HDRIS, fetch_hdri)]:
        for n in names:
            if only and n not in only:
                continue
            print(f'{kind}: {n}')
            try:
                fn(n)
            except Exception as e:  # keep going; report at the end
                print(f'  FAILED {n}: {e}')
