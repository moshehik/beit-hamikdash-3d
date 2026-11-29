# python -I tools/pack-han-figs.py   ->  src/han_figs_data.js  (+ assets/han-figs/atlas-*.webp, assets/han-figs/icons/*.png, assets/han-figs/_contact-*.png)
# Same technique as tools/pack-people.py (green keying, one cell per person per view, colour bleed, WebP atlas, raw base64 with no data: prefix - Netfree rule in ICONS_RULE.md)
# and tools/split-sheet.py + tools/pack-icons.py for the icons. Uses OpenCV instead of scipy for the connected components.
# Existing people (man / elder=sage / kohen / kg) are NOT generated again: their cells are cut out of assets/people/atlas-*.webp.
import os, sys, io, json, base64, subprocess
import numpy as np, cv2
from PIL import Image, ImageFilter, ImageDraw

here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
base = os.path.join(root, 'assets', 'han-figs'); raw = os.path.join(base, 'raw'); icd = os.path.join(base, 'icons')
CELL_H, Q = 256, 72
VIEWS = ('f', 's', 's2', 'b')   # front, side walking (facing right), side standing, back
# result of looking at every sheet by eye: "sheet:row:view" mirrored (a profile that came out facing LEFT)
FLIP = set()

def key_sheet(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = np.clip(1 - ((g - np.maximum(r, b)) - 28) / (100 - 28), 0, 1)
    A = Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    al = np.asarray(A).astype(np.float32) / 255
    a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)
    return np.dstack([a, al * 255]).clip(0, 255).astype(np.uint8)

def grid_of(path, cols=4, rows=2):
    """[[crop per column] per row]; strict: exactly rows*cols full-size figures"""
    rgba = key_sheet(path); mask = (rgba[..., 3] > 70).astype(np.uint8); H, W = mask.shape
    grown = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3)), iterations=10)
    n, lab, st, _ = cv2.connectedComponentsWithStats(grown, 8)
    found = []
    for i in range(1, n):
        x, y, w, h = st[i][:4]
        m = (lab[y:y + h, x:x + w] == i) & (mask[y:y + h, x:x + w] > 0)
        if m.sum() < 0.0012 * H * W or h < 0.12 * H: continue
        crop = rgba[y:y + h, x:x + w].copy()
        keep = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8))
        crop[..., 3] = np.where(keep > 0, crop[..., 3], 0)
        img = Image.fromarray(crop, 'RGBA'); bb = img.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
        if bb: found.append((img.crop(bb), x + w / 2, (y + h / 2) / H))
    if not found: return None
    tall = max(f[0].height for f in found)
    big = [f for f in found if f[0].height >= .72 * tall]
    if len(big) != cols * rows: return None
    big.sort(key=lambda f: f[2])
    return [[f[0] for f in sorted(big[r * cols:(r + 1) * cols], key=lambda f: f[1])] for r in range(rows)]

def bleed(im):
    a = np.asarray(im).copy(); solid = a[..., 3] > 200
    if solid.all() or not solid.any(): return im
    _, lab = cv2.distanceTransformWithLabels((~solid).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    lut = np.zeros((lab.max() + 1, 3), np.uint8); lut[lab[solid]] = a[..., :3][solid]
    a[..., :3] = np.where(solid[..., None], a[..., :3], lut[lab])
    return Image.fromarray(a, 'RGBA')

def anchor(im):
    """x of the hips as a fraction of the cell width, so that all views/frames stand on the same point"""
    a = np.asarray(im)[..., 3]; h = a.shape[0]; xs = np.nonzero(a[int(h * .38):int(h * .55)] > 128)[1]
    return round(float(xs.mean()) / a.shape[1], 3) if len(xs) else .5

def colour(im):
    a = np.asarray(im); h, w = a.shape[:2]; box = a[int(h * .48):int(h * .74), int(w * .3):int(w * .7)]
    px = box[..., :3][box[..., 3] > 200]
    c = np.median(px, axis=0) if len(px) else np.array([128, 128, 128])
    return '#%02x%02x%02x' % tuple(int(v) for v in c)

# ---------- figures ----------
man = json.load(open(os.path.join(root, 'assets', 'people', 'manifest.json'), encoding='utf8'))
def existing(kind, idx):
    """persons idx of an existing atlas kind -> [{view: crop at its own scale}] (cut out of assets/people, nothing is regenerated)"""
    K = man['kinds'][kind]; names = {'f': 'front', 's': 'side', 's2': 'side2', 'b': 'back'}; sheets = {}
    out = []
    for i in idx:
        p = {}
        for v, n in names.items():
            if n not in K: n = 'side'
            V = K[n]
            if V['file'] not in sheets: sheets[V['file']] = Image.open(os.path.join(root, 'assets', 'people', V['file'])).convert('RGBA')
            x, y, w, h = V['cells'][i][:4]
            p[v] = sheets[V['file']].crop((x, y, x + w, y + h))
        out.append(p)
    return out

def generated(sheet, rows=(0, 1)):
    path = os.path.join(raw, sheet + '.jpg')
    if not os.path.exists(path): print('  missing sheet', sheet); return []
    g = grid_of(path)
    if g is None: print('  !! sheet is not a 4x2 grid, skipped:', sheet); return []
    return [dict(zip(VIEWS, [g[r][j].transpose(Image.FLIP_LEFT_RIGHT) if '%s:%d:%s' % (sheet, r, v) in FLIP else g[r][j] for j, v in enumerate(VIEWS)])) for r in rows]

# kind -> (height of the tallest person in amot (kit units), list of persons, indices that are used only when a robe colour was asked for)
KINDS = {
    'man':       (3.22, lambda: existing('man', [0, 1, 2, 3]), []),
    'elder':     (3.22, lambda: existing('sage', [0, 1, 2, 3]), []),
    'kohen':     (3.28, lambda: existing('kohen', [0, 1, 2]), []),
    'kg':        (3.36, lambda: existing('kgg', [0]), []),
    'boy':       (3.05, lambda: generated('boy-quad-a'), []),
    'soldier':   (3.22, lambda: generated('soldier-quad-a', (1,)) + generated('soldier-quad-b'), []),   # a row 0: head uncovered in one view - not used
    'greek':     (3.42, lambda: generated('greek-quad-a'), []),
    'king':      (3.40, lambda: generated('king-quad-a'), [1]),
    'official':  (3.24, lambda: generated('official-quad-a') + generated('official-quad-b'), []),
    'messenger': (3.22, lambda: generated('messenger-quad-b', (0,)), []),
}
os.makedirs(base, exist_ok=True)
data = {'cellH': CELL_H, 'kinds': {}}
tot = 0
for kind, (H, get, lead) in KINDS.items():
    persons = get()
    if not persons: continue
    # every sheet/person group keeps its relative heights: scale by the tallest front view of the kind
    hmax = max(p[v].height for p in persons for v in VIEWS)
    cells = []
    for p in persons:
        # persons of different sheets may be drawn at different scales: normalise each person by his own front view, then keep the natural spread
        s = CELL_H / max(p[v].height for v in VIEWS)
        for v in VIEWS:
            im = p[v]; cells.append(bleed(im.resize((max(8, round(im.width * s)), max(8, round(im.height * s))), Image.LANCZOS)))
    AW = 1024
    while True:
        x = y = rowh = 0; pos = []
        for c in cells:
            if x + c.width + 4 > AW: x = 0; y += rowh + 4; rowh = 0
            pos.append((x, y)); x += c.width + 4; rowh = max(rowh, c.height)
        AH = 1
        while AH < y + rowh: AH *= 2
        if AH <= AW: break
        AW *= 2
    atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
    for c, (px, py) in zip(cells, pos): atlas.paste(c, (px, py))
    f = os.path.join(base, 'atlas-%s.webp' % kind); atlas.save(f, 'WEBP', quality=Q, method=6, alpha_quality=80)
    b = open(f, 'rb').read(); tot += len(b)
    vs = []
    for i in range(len(persons)):
        e = {'c': colour(cells[i * 4])}
        for j, v in enumerate(VIEWS):
            k = i * 4 + j; c = cells[k]
            e[v] = [pos[k][0], pos[k][1], c.width, c.height, anchor(c)]
        if i in lead: e['lead'] = 1
        vs.append(e)
    data['kinds'][kind] = {'H': H, 'w': AW, 'h': AH, 'v': vs, 'b64': base64.b64encode(b).decode()}
    # review sheet
    cw = Image.new('RGB', (4 * 200, len(persons) * (CELL_H + 8)), (70, 110, 150))
    for i, c in enumerate(cells): cw.paste(c, ((i % 4) * 200 + (200 - c.width) // 2, (i // 4) * (CELL_H + 8)), c)
    cw.save(os.path.join(raw, '_contact-%s.png' % kind))
    print('%-10s %d persons, atlas %dx%d, %d KB, colours %s' % (kind, len(persons), AW, AH, len(b) // 1024, ' '.join(v['c'] for v in vs)))

# ---------- icons ----------
os.makedirs(icd, exist_ok=True)
cards, tags = {}, {}
def enc(path, size):
    im = Image.open(path).convert('RGBA').resize((size, size), Image.LANCZOS)
    q = im.quantize(colors=160, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    b = io.BytesIO(); q.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()
qa_f = os.path.join(base, 'qa.json')   # results of looking at every icon sheet by eye
qa = json.load(open(qa_f, encoding='utf8')) if os.path.exists(qa_f) else {}
SKIP = set(qa.get('skip', []))

def patched(name, jpg):
    """small fixes on a raw sheet before it is split: erase stray marks, fill a window with crossed bars, warm a greenish lantern glass"""
    er, pa = qa.get('erase', {}).get(name, []), qa.get('paint', {}).get(name, [])
    if not er and not pa: return jpg, False
    im = Image.open(jpg).convert('RGB'); d = ImageDraw.Draw(im)
    for box in er: d.rectangle(box, fill=(0, 255, 0))
    for op in pa:
        if op[0] == 'circle': _, x, y, r, c = op; d.ellipse([x - r, y - r, x + r, y + r], fill=c)
        else:
            _, x0, y0, x1, y1 = op; a = np.asarray(im).copy(); box = a[y0:y1, x0:x1].astype(np.float32)
            glass = (box[..., 0] > 90) & (box[..., 1] > box[..., 0])
            box[..., 0][glass] = np.minimum(255, box[..., 1][glass] * 1.06); box[..., 1][glass] *= .86; box[..., 2][glass] *= .6
            a[y0:y1, x0:x1] = box.clip(0, 255).astype(np.uint8); im = Image.fromarray(a); d = ImageDraw.Draw(im)
    out = os.path.join(icd, name + '.patched.png'); im.save(out)
    return out, True

files, keyof = {}, {}   # "sheet:index" -> png, "sheet:index" -> key
for fn in sorted(os.listdir(raw)):
    if not (fn.startswith('ic-') and fn.endswith('.json')): continue
    name = fn[:-5]; jpg = os.path.join(raw, name + '.jpg')
    if not os.path.exists(jpg): continue
    meta = json.load(open(os.path.join(raw, fn), encoding='utf8'))
    safe = ['%s_%02d' % (name, i) for i in range(len(meta['keys']))]
    tmp = os.path.join(icd, name + '.meta')
    json.dump({'cols': meta['cols'], 'rows': meta['rows'], 'keys': safe}, open(tmp, 'w'))
    src, temp = patched(name, jpg)
    r = subprocess.run([sys.executable, '-I', os.path.join(here, 'split-sheet.py'), src, tmp, icd], capture_output=True, text=True, env=dict(os.environ, OPENBLAS_NUM_THREADS='1'))
    os.remove(tmp)
    if temp: os.remove(src)
    if r.returncode: print('split failed', name, r.stderr[-300:]); continue
    os.replace(os.path.join(icd, '_contact.png'), os.path.join(raw, '_contact-%s.png' % name))
    for i, (k, sn) in enumerate(zip(meta['keys'], safe)):
        f = os.path.join(icd, sn + '.png')
        if os.path.exists(f): files['%s:%d' % (name, i)] = f; keyof['%s:%d' % (name, i)] = k

chosen = {}   # key -> png (a later sheet replaces an earlier one)
for cell, k in keyof.items():
    if not k.startswith('spare_') and cell not in SKIP: chosen[k] = files[cell]
for k, cell in qa.get('use', {}).items():
    if cell in files: chosen[k] = files[cell]

def lamp_row(src, dst):
    """eight identical lamps in one row and one more raised: composed from a single generated lamp, because the engine does not count reliably"""
    a = np.asarray(Image.open(src).convert('RGBA'))
    n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 90).astype(np.uint8), 8)
    i = 1 + int(np.argmax(st[1:, 4])); x, y, w, h = st[i][:4]
    lamp = a[y:y + h, x:x + w].copy(); lamp[..., 3] = np.where(lab[y:y + h, x:x + w] == i, lamp[..., 3], 0)
    lamp = Image.fromarray(lamp, 'RGBA'); lw = 21; lamp = lamp.resize((lw, max(8, round(lamp.height * lw / lamp.width))), Image.LANCZOS)
    out = Image.new('RGBA', (192, 192), (0, 0, 0, 0)); d = ImageDraw.Draw(out)
    base_y = 128
    d.rounded_rectangle([2, base_y - 2, 189, base_y + 14], radius=4, fill=(196, 170, 128, 255))
    for k in range(8): out.alpha_composite(lamp, (4 + k * lw, base_y - lamp.height))
    top = base_y - lamp.height - 8
    d.rounded_rectangle([170, top, 189, base_y], radius=3, fill=(178, 152, 112, 255))
    out.alpha_composite(lamp, (169, top - lamp.height))
    out.save(dst)

for k, cell in qa.get('row', {}).items():
    if cell in files:
        dst = os.path.join(icd, 'composed_row.png'); lamp_row(files[cell], dst); chosen[k] = dst

for k, f in chosen.items():
    if k.startswith('svc_'): cards[k[4:]] = enc(f, 128)
    else: tags[k] = enc(f, 96)
# review sheet of exactly what is packed
keys = sorted(chosen)
rv = Image.new('RGB', (8 * 120, ((len(keys) + 7) // 8) * 130), (40, 38, 80)); dr = ImageDraw.Draw(rv)
for n_, k in enumerate(keys):
    t = Image.open(chosen[k]).convert('RGBA').resize((112, 112), Image.LANCZOS); rv.paste(t, ((n_ % 8) * 120 + 4, (n_ // 8) * 130 + 2), t)
    dr.text(((n_ % 8) * 120 + 4, (n_ // 8) * 130 + 116), str(n_), fill=(255, 233, 160))
rv.save(os.path.join(raw, '_contact-packed.png'))
json.dump(keys, open(os.path.join(raw, '_packed-keys.json'), 'w', encoding='utf8'), ensure_ascii=False)
for f in os.listdir(icd):   # only the icons that are really used stay next to the project
    if os.path.join(icd, f) not in set(chosen.values()): os.remove(os.path.join(icd, f))

js = '/* נוצר ע"י tools/pack-han-figs.py - אל תערוך ידנית. דמויות ואיקונים של סיורי חנוכה (מנוע Gemini הקיים). base64 גולמי בלי data: (נטפרי); מפוענח ל-blob: בזמן ריצה. */\n'
js += 'const HANFIG_DATA=' + json.dumps(data, separators=(',', ':')) + ';\n'
js += 'const HANFIG_ICONS=' + json.dumps(cards, separators=(',', ':')) + ';\n'
js += 'const HANFIG_TAGS=' + json.dumps(tags, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(root, 'src', 'han_figs_data.js'), 'w', encoding='utf8', newline='\n').write(js)
print('figures: %d KB webp; cards %d, step icons %d; src/han_figs_data.js %d KB' % (tot // 1024, len(cards), len(tags), len(js.encode('utf8')) // 1024))
