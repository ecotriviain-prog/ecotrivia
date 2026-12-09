"""
Garden tools shown as themselves, from free CC0 mint.gg models (mint.gg/free-3d-models, no attribution needed):
pruners, hedge shears, sickles, trowels, cultivators, loppers, a bow rake and a lawn mower. Each is turned to face
the aisle (-Y), scaled to real size and stood on z=0. Tools of a range get the range's grip colour from the name.

    parts, marks = build('pruner', 'Mungooz Razor Bypass Pruner')
"""
from props_watering import MINT, MINT_DIR, Kit, mint
import os

# model -> (file, how to size it, metres, turn about Z in degrees, stand a lying model up)
MINT.update({
    't_pruner': ('pruning-shears', 'height', 0.21, 90, False),
    't_pruner2': ('garden-pruning-shears', 'height', 0.21, 90, False),
    't_hedge': ('hedge-shears', 'height', 0.42, 90, False),
    't_sickle': ('hand-sickle', 'height', 0.36, 90, False),
    't_trowel': ('garden-hand-trowel', 'height', 0.3, 0, False),
    't_transplanter': ('garden-trowel', 'height', 0.2, 0, False),
    't_cultivator': ('garden-claw-cultivator', 'height', 0.24, 0, False),
    't_lopper': ('long-handled-garden-loppers', 'height', 0.72, 0, 'down'),   # blades up, out of the bucket
    't_bowrake': ('garden-bow-rake', 'height', 1.45, 0, 'invert'),
    't_mower': ('red-push-lawn-mower', 'height', 0.9, 0, False),
})
# Range -> grip colour (the models' red grips take it)
GRIPS = [('saber', (0.95, 0.42, 0.05)), ('razor', (0.08, 0.3, 0.7)), ('comfy', (0.15, 0.5, 0.2)),
         ('titan', (0.12, 0.12, 0.13)), ('sharpy', (0.95, 0.72, 0.06)), ('snippy', (0.55, 0.15, 0.5)),
         ('edgemaster', (0.12, 0.42, 0.42)), ('wooden', (0.45, 0.26, 0.12)), ('heavy duty', (0.2, 0.2, 0.22))]
_ALT = {'pruner': 0}


def has(model):
    return f't_{model}' in MINT and os.path.exists(os.path.join(MINT_DIR, MINT[f't_{model}'][0] + '.glb'))


def build(model, name):
    """Parts of one tool and where its EcoTrivia mark goes."""
    n = name.lower()
    k = Kit()
    form = f't_{model}'
    if model in _ALT:  # two different models in turn, so a row of pruners or loppers is not all the same
        if _ALT[model] % 2:
            form += '2'
        _ALT[model] += 1
    tint = next((c for w, c in GRIPS if w in n), None)
    mint(k, form, name, tint, pick='red')
    if model == 'mower':
        k.mark_ray(0.5, 0.3, 0.14, light=True)
    elif model == 'hedge':
        k.mark_ray(0.5, 0.3, 0.06, light=True)
    return k.parts, k.marks
