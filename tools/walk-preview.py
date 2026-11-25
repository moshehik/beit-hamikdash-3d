# python tools/walk-preview.py <out.gif> [kind,kind...] [persons=4]
# Offline preview of the two-frame walk WITHOUT a browser or the 3D model: composes the packed atlas cells the same way the shader picks them
# (side frames by step phase, 2*pi per 1.5 m, small bob and forward lean, hip anchor). It is an approximation of src/real_people.js, not a render of it.
import sys, json, math, os
from PIL import Image, ImageDraw

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(root, 'assets', 'people', 'people.json'), encoding='utf8'))
man = json.load(open(os.path.join(root, 'assets', 'people', 'manifest.json'), encoding='utf8'))
out = sys.argv[1]
kinds = (sys.argv[2] if len(sys.argv) > 2 else 'man,woman').split(',')
N = int(sys.argv[3]) if len(sys.argv) > 3 else 4
CH = d['cellH']; PXM = CH / 1.75; SPEED = 1.0; FPS = 12; W = 960; ROW = CH + 34

def cells(kind, view):
    v = man['kinds'][kind][view]; at = Image.open(os.path.join(root, 'assets', 'people', v['file'])).convert('RGBA')
    return [(at.crop((c[0], c[1], c[0] + c[2], c[1] + c[3])), c[5] if len(c) > 5 else .5) for c in v['cells']]

rows = []
for k in kinds:
    s = cells(k, 'side'); s2 = cells(k, 'side2') if 'side2' in man['kinds'][k] else s
    step = max(1, len(s) // N)
    rows.append((k, [(s[i], s2[i]) for i in range(0, len(s), step)][:N]))
cycle = 1.5 / SPEED                     # seconds per stride pair
loop_m = (W + 200) / PXM                # walking lane (metres) before wrapping
frames_n = int(round(math.ceil(3 * cycle * FPS)))
frames = []
for f in range(frames_n):
    t = f / FPS
    im = Image.new('RGBA', (W, ROW * len(rows)), (196, 205, 214, 255)); dr = ImageDraw.Draw(im)
    for r, (k, ppl) in enumerate(rows):
        base = r * ROW + CH + 20
        dr.rectangle([0, base, W, r * ROW + ROW], fill=(182, 174, 156, 255))
        for i, (a, b) in enumerate(ppl):
            dist = SPEED * t + i * .37
            ph = dist * 4.19 + i * 1.3
            spr, an = a if abs(math.cos(ph)) >= .62 else b
            x = ((i * loop_m / len(ppl) + SPEED * t) % loop_m) * PXM - 100
            lift = abs(math.sin(ph)) * .014 * spr.height
            lean = int(round(.012 * spr.height))
            sheared = spr.transform((spr.width + lean, spr.height), Image.AFFINE, (1, lean / spr.height, -lean, 0, 1, 0), resample=Image.BILINEAR)
            im.alpha_composite(sheared, (max(0, int(x - an * spr.width)), int(base - spr.height - lift)) ) if 0 <= x - an * spr.width < W else None
    frames.append(im.convert('RGB'))
frames[0].save(out, save_all=True, append_images=frames[1:], duration=int(1000 / FPS), loop=0, optimize=True)
print(out, len(frames), 'frames', frames[0].size)
