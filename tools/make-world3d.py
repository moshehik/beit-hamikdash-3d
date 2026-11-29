# python -I tools/make-world3d.py [--preview <file.png>]  -> src/world3d_data.js (WORLD3D_DATA: height PNG + colour WebP, raw base64)
# The wider ancient world around the Land of Israel model (Italy .. Persia, Egypt .. Black Sea).
# Height source (the only network source, downloaded once into tools/_cache/world-tiles, git-ignored):
#   AWS Open Data "Terrain Tiles" terrarium PNG, zoom 5 (18 tiles), https://s3.amazonaws.com/elevation-tiles-prod/terrarium/
# Colours are procedural, same family as tools/make-eretz.py. Rainfall, river courses, lakes, the Aral shore, vegetation are ESTIMATES.
# No modern borders, no names. The Land of Israel itself is composited from src/eretz_data.js so the two models meet without a colour seam.
import os, io, sys, math, json, base64, time, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
CACHE = os.path.join(HERE, '_cache', 'world-tiles'); os.makedirs(CACHE, exist_ok=True)
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
LON0, LON1, LAT0, LAT1 = 8.0, 64.0, 22.0, 48.0      # data box
Z = 5
TEXW = 2048; TEXH = int(round(TEXW * (LAT1 - LAT0) / (LON1 - LON0)))
HSTEP = 0.1                                          # height grid (node registered, includes the box edges)
HW = int(round((LON1 - LON0) / HSTEP)) + 1; HH = int(round((LAT1 - LAT0) / HSTEP)) + 1

# ---------------- download ----------------
def tx(lon): return (lon + 180) / 360 * 2 ** Z
def ty(lat):
    r = math.radians(lat); return (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** Z
x0, x1 = int(tx(LON0)), int(tx(LON1 - 1e-6)); y0, y1 = int(ty(LAT1)), int(ty(LAT0 + 1e-6))
tiles = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
assert len(tiles) <= 40, 'more tiles than approved (40): %d' % len(tiles)
W = (x1 - x0 + 1) * 256; H = (y1 - y0 + 1) * 256
mosaic = np.zeros((H, W), np.float32); total = 0; fetched = 0
for x, y in tiles:
    fp = os.path.join(CACHE, 't_%d_%d_%d.png' % (Z, x, y))
    if not os.path.exists(fp):
        req = urllib.request.Request('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png' % (Z, x, y), headers={'User-Agent': 'dem-fetch/1.0'})
        for att in range(4):
            try:
                data = urllib.request.urlopen(req, timeout=60).read()
                assert data[:8] == b'\x89PNG\r\n\x1a\n', 'not a PNG'
                open(fp, 'wb').write(data); fetched += 1; break
            except Exception:
                if att == 3: raise
                time.sleep(2)
    total += os.path.getsize(fp)
    a = np.asarray(Image.open(fp).convert('RGB'), np.float32)
    assert a.shape == (256, 256, 3)
    mosaic[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
print('tiles', len(tiles), 'z', Z, 'x', x0, x1, 'y', y0, y1, '| downloaded now', fetched, '| cache %.2f MB' % (total / 1e6))

def sample(lons, lats):
    """bilinear sample of the Web-Mercator mosaic on an equirectangular grid"""
    pxx = (np.array([tx(l) for l in lons]) - x0) * 256 - .5
    pyy = (np.array([ty(l) for l in lats]) - y0) * 256 - .5
    ix = np.clip(np.floor(pxx).astype(int), 0, W - 2); fx = np.clip(pxx - ix, 0, 1)[None, :].astype(np.float32)
    iy = np.clip(np.floor(pyy).astype(int), 0, H - 2); fy = np.clip(pyy - iy, 0, 1)[:, None].astype(np.float32)
    a = mosaic[np.ix_(iy, ix)]; b = mosaic[np.ix_(iy, ix + 1)]; c = mosaic[np.ix_(iy + 1, ix)]; d = mosaic[np.ix_(iy + 1, ix + 1)]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

# ---------------- texture grid ----------------
nx, ny = TEXW, TEXH
SX = (LON1 - LON0) / nx; SY = (LAT1 - LAT0) / ny
lons = LON0 + (np.arange(nx) + .5) * SX; lats = LAT1 - (np.arange(ny) + .5) * SY
LON, LAT = np.meshgrid(lons.astype(np.float32), lats.astype(np.float32))
dem = sample(lons, lats).astype(np.float32)
def px(lon, lat): return ((lon - LON0) / SX, (LAT1 - lat) / SY)

def blur(a, r):
    r = int(r)
    if r < 1: return a
    k = 2 * r + 1
    def f(x, ax):
        c = np.cumsum(np.pad(x, [(r + 1, r) if i == ax else (0, 0) for i in range(2)], mode='edge'), axis=ax, dtype=np.float64)
        sl = lambda s: tuple(s if i == ax else slice(None) for i in range(2))
        return ((c[sl(slice(k, None))] - c[sl(slice(None, -k))]) / k).astype(np.float32)
    return f(f(a, 0), 1)
rng = np.random.default_rng(23)
def noise(r, amp=1.0): return blur(rng.standard_normal((ny, nx)).astype(np.float32), r) * amp * math.sqrt(2 * r + 1)
def draw_mask(fn, ss=2, soft=0):
    """anti-aliased mask: fn(draw, p) draws with p(lon,lat) -> pixel on a supersampled canvas"""
    im = Image.new('L', (nx * ss, ny * ss), 0); d = ImageDraw.Draw(im)
    fn(d, lambda lon, lat: (px(lon, lat)[0] * ss, px(lon, lat)[1] * ss), ss)
    if soft: im = im.filter(ImageFilter.GaussianBlur(soft * ss))
    return np.asarray(im.resize((nx, ny), Image.LANCZOS), np.float32) / 255

# ---------------- water (seas measured by flood fill from known sea points) ----------------
def flood(allow, seeds):
    im = Image.fromarray((allow * 255).astype(np.uint8)).copy()   # fromarray is read-only: floodfill would silently do nothing
    for lat, lon in seeds:
        x, y = (int(v) for v in px(lon, lat))
        if im.getpixel((x, y)) == 255: ImageDraw.floodfill(im, (x, y), 128)
        elif im.getpixel((x, y)) != 128: print('  seed on land, skipped:', lat, lon)
    return np.asarray(im) == 128
SEAS = [(34.0, 25.0), (40.0, 12.0), (43.0, 15.5), (38.5, 25.2), (40.75, 28.0), (43.2, 34.0), (46.2, 36.7), (24.0, 36.5), (28.0, 34.4), (28.8, 33.1), (28.7, 34.75), (27.0, 51.0), (23.5, 60.0)]
sea = flood(dem <= 0.0, SEAS)
assert sea.mean() > 0.12, 'sea flood failed'
CASP_LVL = -28.0
casp = flood(dem <= -20.0, [(42.0, 50.8), (40.0, 51.5), (44.5, 50.0)]) & ~sea
ARAL_LVL = 50.0   # historical (high) shore of the Aral basin - ESTIMATE
aral = flood((dem <= ARAL_LVL) & (LON > 58.0) & (LON < 62.0) & (LAT > 43.4) & (LAT < 46.8), [(45.0, 59.6), (44.6, 58.8), (45.8, 60.4)])
def ellipse(d, p, lat, lon, rlat, rlon):
    a = p(lon - rlon, lat + rlat); b = p(lon + rlon, lat - rlat); d.ellipse([a, b], fill=255)
LAKE_POLY = [  # natural lakes, simplified outlines - ESTIMATE
    [(42.5, 38.45), (42.9, 38.35), (43.35, 38.45), (43.4, 38.75), (43.65, 38.95), (43.35, 38.95), (43.0, 38.7), (42.55, 38.65)],     # Van
    [(45.25, 37.25), (45.7, 37.25), (45.75, 37.7), (45.55, 38.1), (45.15, 38.25), (45.05, 37.8), (45.35, 37.6)],                     # Urmia
    [(45.0, 40.6), (45.25, 40.55), (45.65, 40.2), (45.6, 40.1), (45.3, 40.15), (45.05, 40.4)],                                       # Sevan
    [(33.25, 38.95), (33.45, 38.95), (33.55, 38.6), (33.35, 38.55)],                                                                # Tuz
    [(30.45, 29.48), (30.85, 29.52), (30.75, 29.42), (30.5, 29.4)]]                                                                 # Moeris (Fayum), today Qarun
lakes = draw_mask(lambda d, p, ss: [d.polygon([p(*q) for q in poly], fill=255) for poly in LAKE_POLY]) > .5

# ---------------- elevation used by the model: same rule as the Israel model for the sea floor ----------------
elev = dem.copy()
elev[sea] = np.maximum(-40.0, np.minimum(0.0, dem[sea]) * 0.08)
elev[casp] = CASP_LVL; elev[aral] = ARAL_LVL

# ---------------- hillshade ----------------
water = sea | casp | aral
ev = np.where(sea, 0.0, elev)
dy_m = SY * 110574; dx_m = (SX * 111320 * np.cos(np.radians(LAT))).astype(np.float32)
gx = np.zeros_like(ev); gy = np.zeros_like(ev)
gx[:, 1:-1] = (ev[:, 2:] - ev[:, :-2]) / (2 * dx_m[:, 1:-1]); gy[1:-1] = (ev[:-2] - ev[2:]) / (2 * dy_m)
VE = 7.0
slope = np.arctan(VE * np.hypot(gx, gy)); aspect = np.arctan2(-gx * VE, -gy * VE)
az = math.radians(315); zen = math.radians(42)
hs = math.cos(zen) * np.cos(slope) + math.sin(zen) * np.sin(slope) * np.cos(az - aspect)
hs = np.clip(hs / math.cos(zen), 0.45, 1.35)
rawslope = np.hypot(gx, gy)

# ---------------- climate: yearly rainfall (mm) from hand-set control points - ESTIMATE ----------------
RAIN = [  # lat, lon, mm
 (45.5, 10, 900), (46.8, 11, 1100), (44, 11, 800), (41.9, 12.5, 750), (40.5, 15.5, 700), (38, 14, 560), (40, 9, 550), (47.5, 16, 700), (47, 22, 560), (44.5, 18, 950), (42.5, 19.5, 1300),
 (44.5, 25, 600), (47, 29, 480), (47, 35, 420), (47.5, 41, 380), (46.5, 47, 220), (47, 53, 180), (47, 61, 180), (44.5, 34, 480), (45, 39, 650), (43, 42, 1600), (42, 42, 1700), (41.5, 46, 600),
 (42.5, 23, 600), (40.5, 22, 550), (39.5, 21, 1100), (38, 23.7, 400), (37, 22, 750), (35.2, 25, 500), (38.5, 27.5, 650), (37, 30.5, 850), (39, 33, 340), (38, 33.5, 300), (41.2, 32, 1000), (41, 39.5, 1400),
 (39.7, 37, 450), (39.5, 41.5, 520), (37.2, 36, 750), (37.5, 41, 550), (38, 43.5, 450), (40, 44.5, 350), (38.5, 46.5, 330), (35, 33, 450), (36.2, 36.2, 800), (35.5, 35.9, 850), (34, 36, 750),
 (36.2, 37.2, 320), (33.5, 36.3, 180), (34.5, 38.5, 130), (35.3, 40.2, 150), (36.4, 43.1, 370), (35.5, 44.5, 360), (36.5, 45, 750), (33.3, 44.4, 130), (31, 46.5, 110), (30.4, 48, 150),
 (32, 40, 70), (29, 40, 55), (26, 44, 90), (24.5, 47, 80), (24, 40, 50), (23, 52, 40), (29.5, 47.5, 110), (25.3, 51.5, 80), (23.5, 58, 100), (28, 37, 40),
 (34.5, 47, 420), (32.5, 50, 480), (30, 52.5, 300), (28, 55, 180), (32.6, 51.7, 125), (35.7, 51.4, 240), (37.3, 49.6, 1500), (36.7, 53, 800), (34, 54, 90), (30.5, 58, 70), (31.5, 60.5, 60), (36.3, 59.6, 260),
 (38, 58.4, 220), (40, 58, 90), (43, 56, 100), (41.5, 62, 110), (45, 59, 120), (27, 61, 110), (34.3, 62, 240),
 (30, 31.2, 25), (31.2, 29.9, 190), (31.3, 33.8, 90), (29.5, 34, 25), (26, 32.5, 2), (23, 30, 1), (26, 25, 2), (28.5, 28, 5), (23, 36, 20), (30, 20, 40), (28, 15, 10), (25, 11, 8),
 (32.7, 21.8, 420), (31, 18, 150), (32.9, 13.2, 300), (31, 10, 90), (34, 9, 160), (36.8, 10.2, 480), (36.5, 8.5, 800), (33, 22, 250), (30, 25, 10)]
def rain_field():
    ys = lats.astype(np.float32); xs = lons.astype(np.float32)
    num = np.zeros((ny, nx), np.float32); den = np.zeros((ny, nx), np.float32)
    for la, lo, mm in RAIN:
        d2 = (LAT - la) ** 2 + ((LON - lo) * 0.82) ** 2
        w = 1.0 / (d2 + 0.6) ** 2.2
        num += w * mm; den += w
    return num / den
es = blur(np.where(water, 0, dem).astype(np.float32), 6)
R = rain_field() * np.clip(1 + 0.00022 * (np.maximum(0, es) - 500), 0.9, 1.5)
R *= np.clip(1 + noise(14) * 0.35 + noise(4) * 0.2, 0.7, 1.35)
R *= 1 - 0.14 * np.clip((LON - 38) / 6, 0, 1).astype(np.float32) * np.clip((40 - LAT) / 3, 0, 1).astype(np.float32)   # drier oak hills of the Zagros

# ---------------- colours (ramp = tools/make-eretz.py) ----------------
ramp = [(0, (226, 208, 166)), (60, (222, 203, 152)), (150, (214, 192, 128)), (250, (198, 184, 110)), (350, (170, 170, 94)), (450, (142, 158, 80)), (600, (108, 142, 68)), (800, (80, 120, 58)), (1100, (60, 102, 52))]
xs_ = [r[0] for r in ramp]
rgb = np.stack([np.interp(R, xs_, [r[1][c] for r in ramp]) for c in range(3)], -1).astype(np.float32)
nz = noise(2) * 0.45 + noise(7) * 0.5
def tint(m, col, k=1.0):
    global rgb
    a = np.clip(m * k, 0, 1).astype(np.float32)[..., None]
    rgb = rgb * (1 - a) + np.array(col, np.float32) * a
wood = np.clip((R - 430) / 250, 0, 1) * np.clip(0.55 + nz * 0.8, 0, 1) * np.clip((rawslope * VE - 0.03) * 4, 0.3, 1)
tint(wood, (64, 98, 48), 0.55)
farm = np.clip((R - 280) / 200, 0, 1) * np.clip(1 - rawslope * 60, 0, 1) * np.clip(0.6 + nz * 0.6, 0, 1)
tint(farm, (178, 180, 98), 0.5)
# dry mountains: bare rock instead of green/sand
dry = np.clip((420 - R) / 250, 0, 1)
tint(dry * np.clip((es - 700) / 1500, 0, 1) * np.clip(0.8 + nz * 0.4, 0, 1), (166, 136, 98), 0.7)
tint(dry * np.clip(rawslope * 45 - 0.15, 0, 1), (150, 122, 90), 0.45)
# sand seas / gravel deserts - ESTIMATED extents
def blobs(lst, soft):
    return draw_mask(lambda d, p, ss: [ellipse(d, p, *b) for b in lst], 1, soft)
sand = blobs([(26.0, 25.0, 2.6, 3.2), (28.2, 27.0, 1.6, 1.3), (27.5, 12.5, 2.0, 2.8), (31.0, 8.5, 1.8, 1.6), (28.6, 41.2, 1.2, 2.2), (23.0, 49.0, 2.0, 5.0), (26.0, 45.6, 1.6, .6), (39.5, 61.0, 1.4, 3.0), (42.5, 62.5, 1.5, 2.0)], 14)
tint(sand * np.clip(0.8 + nz * 0.4, 0, 1), (233, 205, 138), 0.7)
salt = blobs([(34.5, 54.6, .55, 1.5), (30.8, 58.6, 1.0, .8), (29.6, 26.2, .35, .9), (33.8, 8.4, .35, .8), (33.9, 54.0, .3, .5)], 5)
tint(salt * np.clip(0.7 + nz * 0.4, 0, 1), (226, 218, 196), 0.6)
lava = blobs([(33.0, 37.2, .9, 1.0), (25.8, 39.8, 1.2, .6), (27.0, 17.8, .8, 1.2)], 7)
tint(lava * np.clip(0.7 + nz * 0.5, 0, 1), (104, 92, 78), 0.45)
# cold steppe north of the Black Sea / Caspian
tint(np.clip((LAT - 44.5) / 2, 0, 1) * np.clip((480 - R) / 150, 0, 1) * np.clip((LON - 28) / 3, 0, 1), (172, 168, 112), 0.5)

# ---------------- rivers (ESTIMATED courses, lon/lat) ----------------
NILE = [(31.3, 22.0), (32.1, 22.7), (32.7, 23.3), (32.89, 24.09), (32.9, 24.9), (32.55, 25.35), (32.62, 25.7), (32.75, 26.15), (32.25, 26.05), (31.9, 26.45), (31.2, 27.18), (30.85, 27.75), (30.75, 28.1), (30.9, 28.65), (31.12, 29.07), (31.22, 29.6), (31.23, 30.1)]
ROSETTA = [(31.23, 30.1), (30.95, 30.35), (30.8, 30.75), (30.65, 31.05), (30.37, 31.47)]
DAMIETTA = [(31.23, 30.1), (31.18, 30.5), (31.2, 30.9), (31.4, 31.05), (31.72, 31.3), (31.84, 31.52)]
EUPHRATES = [(41.3, 39.9), (40.4, 39.8), (39.5, 39.75), (38.75, 39.45), (38.6, 38.95), (38.75, 38.8), (38.35, 38.45), (38.7, 37.95), (38.3, 37.5), (37.95, 37.1), (38.05, 36.65), (38.2, 36.1), (38.55, 35.9), (39.05, 35.95), (39.7, 35.65), (40.15, 35.33), (40.6, 34.9), (40.9, 34.55), (41.35, 34.4), (42.0, 34.1), (42.5, 33.95), (42.85, 33.64), (43.4, 33.4), (43.85, 33.1), (44.3, 32.75), (44.42, 32.5), (44.7, 32.15), (45.0, 31.9), (45.3, 31.3), (45.8, 31.05), (46.25, 30.97), (46.8, 30.95), (47.43, 31.0)]
EUPH_E = [(41.75, 39.0), (40.7, 38.7), (39.7, 38.75), (39.0, 38.85), (38.75, 38.8)]   # Murat
TIGRIS = [(39.4, 38.48), (39.9, 38.25), (40.23, 37.9), (40.65, 37.85), (41.4, 37.71), (41.9, 37.75), (42.19, 37.33), (42.45, 37.0), (42.85, 36.65), (43.13, 36.34), (43.3, 35.9), (43.24, 35.5), (43.5, 35.0), (43.68, 34.6), (43.87, 34.2), (44.15, 33.8), (44.4, 33.34), (44.6, 33.1), (45.1, 32.75), (45.82, 32.5), (46.5, 32.2), (47.15, 31.84), (47.43, 31.0)]
SHATT = [(47.43, 31.0), (47.8, 30.5), (48.15, 30.4), (48.55, 29.95)]
BIG = [NILE, EUPHRATES, TIGRIS, SHATT]
MID = [ROSETTA, DAMIETTA, EUPH_E,
 [(42.9, 36.0), (43.4, 36.0), (44.0, 36.2), (44.4, 36.8)],                                                            # Great Zab
 [(44.4, 33.34), (44.9, 33.9), (45.2, 34.6), (45.8, 34.9)],                                                           # Diyala
 [(40.6, 34.95), (40.7, 35.8), (40.75, 36.5), (40.0, 36.85)],                                                         # Khabur
 [(48.15, 30.4), (48.7, 31.3), (48.85, 32.0), (49.5, 32.1), (50.1, 32.2)],                                            # Karun
 [(36.2, 36.2), (36.4, 35.9), (36.6, 35.45), (36.75, 35.1), (36.7, 34.7), (36.45, 34.4), (36.2, 34.05)],              # Orontes
 [(36.0, 41.73), (35.0, 41.2), (34.4, 40.5), (33.5, 39.9), (33.6, 39.2), (34.8, 38.9), (35.8, 39.2), (36.9, 39.6), (38.0, 39.85)],   # Halys
 [(27.1, 38.55), (27.9, 38.55), (28.8, 38.25), (29.4, 38.0)],                                                          # Hermus / Meander
 [(29.65, 45.2), (28.9, 45.25), (28.0, 45.43), (27.9, 44.9), (27.9, 44.3), (27.3, 44.1), (26.0, 43.85), (24.5, 43.7), (22.9, 43.8), (22.6, 44.3), (22.4, 44.7), (21.4, 44.8), (20.4, 44.82), (19.3, 45.25), (18.9, 45.9), (18.95, 46.5), (19.05, 47.5), (18.2, 47.75), (17.0, 48.0)],   # Danube
 [(32.3, 46.6), (33.4, 46.75), (34.4, 47.5), (35.0, 47.8)],                                                           # Dnieper
 [(39.3, 47.1), (40.2, 47.3), (41.2, 47.5), (42.2, 47.6), (43.0, 48.0)],                                              # Don
 [(49.4, 39.35), (48.5, 39.9), (47.6, 40.3), (46.4, 40.9), (45.0, 41.45), (44.1, 41.8), (43.0, 41.8), (42.6, 41.4)],  # Kura
 [(48.5, 39.9), (47.8, 39.7), (46.5, 38.9), (45.4, 39.0), (44.4, 39.8), (43.3, 40.1), (41.9, 40.0)],                  # Araxes
 [(12.4, 44.95), (11.6, 44.9), (10.4, 45.0), (9.4, 45.1), (8.4, 45.1)],                                               # Po
 [(12.25, 41.75), (12.48, 41.9), (12.45, 42.4), (12.1, 43.0), (12.1, 43.6)],                                          # Tiber
 [(59.6, 43.9), (60.0, 43.0), (60.6, 41.9), (61.4, 41.2), (62.4, 40.0), (63.6, 39.2), (64.0, 39.0)]]                  # Oxus
# irrigated land along the Nile, in the delta and in Babylonia - ESTIMATE
def lines(ls, w):
    return lambda d, p, ss: [d.line([p(*q) for q in l], fill=255, width=w * ss, joint='curve') for l in ls]
nilev = draw_mask(lines([NILE], 8), 2, 1.2)
delta = draw_mask(lambda d, p, ss: d.polygon([p(*q) for q in [(31.2, 29.95), (30.75, 30.4), (29.95, 31.15), (30.4, 31.45), (31.0, 31.58), (31.85, 31.5), (32.25, 31.25), (31.85, 30.65), (31.45, 30.15)]], fill=255), 2, 2)
fayum = blobs([(29.32, 30.85, .17, .3)], 2)
tint(np.maximum(np.maximum(nilev * 1.4, delta), fayum) * np.clip(0.85 + nz * 0.2, 0, 1) * (~water), (96, 138, 62), 0.92)
meso = draw_mask(lambda d, p, ss: d.polygon([p(*q) for q in [(43.2, 33.7), (44.4, 33.6), (45.9, 32.8), (47.4, 31.9), (47.7, 31.0), (47.0, 30.7), (45.8, 30.9), (44.8, 31.8), (43.8, 32.8)]], fill=255), 2, 9)
tint(meso * np.clip(0.55 + nz * 0.7, 0, 1) * (~water), (150, 166, 88), 0.75)
strips = draw_mask(lines([EUPHRATES[10:], TIGRIS[8:]], 6), 2, 3)
tint(strips * np.clip(0.8 + nz * 0.4, 0, 1) * (~water), (112, 144, 70), 0.8)
marsh = blobs([(31.1, 47.2, .45, .7), (31.8, 47.5, .3, .35), (45.25, 29.3, .3, .35)], 3)
tint(marsh * np.clip(0.7 + nz * 0.4, 0, 1) * (~water), (112, 148, 108), 0.8)
# snow caps
snowline = np.interp(LAT, [22, 32, 37, 42, 48], [4600, 3900, 3500, 2900, 2600]).astype(np.float32)
tint(np.clip((dem - snowline) / 500 + nz * 0.15, 0, 1) * (~water), (244, 246, 250), 0.9)
# hillshade + a little grain
rgb *= (hs * 0.95 + 0.05)[..., None]
rgb += (noise(1) * 3.0)[..., None]
rgb = np.clip(rgb, 0, 255)
# water: same depth ramp as the Israel texture near the shore, a deeper blue far below
depth = np.clip(-dem / 450, 0, 1)
seaC = np.stack([np.interp(depth, [0, 1], [r, q]) for r, q in ((96, 38), (168, 92), (190, 128))], -1).astype(np.float32)
deep = np.clip((-dem - 1600) / 2200, 0, 1)[..., None].astype(np.float32)
seaC = seaC * (1 - deep * .55) + np.array((24, 62, 98), np.float32) * deep * .55
seaC = np.stack([blur(seaC[..., c].astype(np.float32), 1) for c in range(3)], -1)
rgb[sea] = seaC[sea]
rgb[casp | aral] = (62, 124, 160)
rgb[lakes] = (88, 154, 184)
# rivers
def paint(mask, col, k=1.0):
    global rgb
    a = np.clip(mask * k, 0, 1)[..., None]
    rgb = rgb * (1 - a) + np.array(col, np.float32) * a
paint(draw_mask(lines(MID, 2), 3) * (~sea), (64, 130, 174), 1.15)
paint(draw_mask(lines(BIG, 4), 3) * (~sea), (52, 118, 170), 1.25)
# pale shore line
allw = water | lakes
grown = np.asarray(Image.fromarray((allw * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
s = grown & ~allw
rgb[s] = rgb[s] * 0.55 + np.array((244, 236, 208), np.float32) * 0.45

# ---------------- the Land of Israel: composite the detailed texture and blend the colours around it ----------------
src = open(os.path.join(ROOT, 'src', 'eretz_data.js'), encoding='utf8').read()
EZ = json.loads(src[src.index('window.ERETZ_DATA=') + len('window.ERETZ_DATA='):].strip().rstrip(';'))
IL0, IL1, IA0, IA1 = EZ['tbox']
ez = Image.open(io.BytesIO(base64.b64decode(EZ['tex']))).convert('RGB')
i0 = int(round((IL0 - LON0) / SX)); i1 = int(round((IL1 - LON0) / SX)); j0 = int(round((LAT1 - IA1) / SY)); j1 = int(round((LAT1 - IA0) / SY))
# resample exactly onto the world pixel grid
ew, eh = ez.size
box = ((LON0 + i0 * SX - IL0) / (IL1 - IL0) * ew, (IA1 - (LAT1 - j0 * SY)) / (IA1 - IA0) * eh,
       (LON0 + i1 * SX - IL0) / (IL1 - IL0) * ew, (IA1 - (LAT1 - j1 * SY)) / (IA1 - IA0) * eh)
box = (max(0, box[0]), max(0, box[1]), min(ew, box[2]), min(eh, box[3]))
isr = np.asarray(ez.resize((i1 - i0, j1 - j0), Image.LANCZOS, box=box), np.float32)
land_i = (~allw)[j0:j1, i0:i1].astype(np.float32)
diff = (isr - rgb[j0:j1, i0:i1]) * land_i[..., None]
r_ = 7
dsm = np.stack([blur(diff[..., c].astype(np.float32), r_) for c in range(3)], -1)
wsm = blur(land_i, r_)[..., None]
dsm = np.where(wsm > .08, dsm / np.maximum(wsm, .08), 0)
FEATHER = 2.2   # degrees
cx = np.clip(np.arange(nx) - i0, 0, i1 - i0 - 1); cy = np.clip(np.arange(ny) - j0, 0, j1 - j0 - 1)
off = dsm[np.ix_(cy, cx)]
dist = np.hypot(np.maximum(0, np.maximum(IL0 - LON, LON - IL1)), np.maximum(0, np.maximum(IA0 - LAT, LAT - IA1)))
k = np.clip(1 - dist / FEATHER, 0, 1); k = k * k * (3 - 2 * k)
k[allw] = 0; k[j0:j1, i0:i1] = 0
off = np.stack([blur(off[..., c].astype(np.float32), 3) for c in range(3)], -1)
rgb = np.clip(rgb + off * k[..., None], 0, 255)
rgb[j0:j1, i0:i1] = isr

img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.35))

# ---------------- heights: area average -> node grid, 8 m steps, 16 bit in a PNG (R=hi G=lo; metres = v*8 - 800) ----------------
F = 4   # super-sampling of the node grid
hl = LON0 + (np.arange((HW - 1) * F + 1) / F) * HSTEP; ht = LAT1 - (np.arange((HH - 1) * F + 1) / F) * HSTEP
fine = sample(hl, ht).astype(np.float32)
def nearest(m, lo, la):
    ix = np.clip(((lo - LON0) / SX).astype(int), 0, nx - 1); iy = np.clip(((LAT1 - la) / SY).astype(int), 0, ny - 1)
    return m[np.ix_(iy, ix)]
fsea = nearest(sea, hl, ht); fc = nearest(casp, hl, ht); fa = nearest(aral, hl, ht)
fine = np.where(fsea, np.maximum(-40.0, np.minimum(0.0, fine) * 0.08), fine)
fine = np.where(fc, CASP_LVL, fine); fine = np.where(fa, ARAL_LVL, fine)
pad = np.pad(fine, F // 2, mode='edge')
m = np.zeros((HH, HW), np.float32)
for j in range(HH):
    for i in range(HW):
        m[j, i] = pad[j * F:j * F + F + 1, i * F:i * F + F + 1].mean()
v = np.clip(np.round((m + 800) / 8), 0, 65535).astype(np.uint16)
png = np.zeros((HH, HW, 3), np.uint8); png[..., 0] = v >> 8; png[..., 1] = v & 255
pb = io.BytesIO(); Image.fromarray(png).save(pb, 'PNG', optimize=True); pb = pb.getvalue()

# ---------------- write (keep the whole file under the size target) ----------------
TARGET = 700 * 1000
for q in (74, 68, 62, 56, 50, 44, 38):
    tb = io.BytesIO(); img.save(tb, 'WEBP', quality=q, method=6); tb = tb.getvalue()
    out = {'box': [LON0, LON1, LAT0, LAT1], 'tbox': [LON0, LON1, LAT0, LAT1], 'hw': HW, 'hh': HH,
           'h': base64.b64encode(pb).decode(), 'tex': base64.b64encode(tb).decode()}
    text = ('/* נוצר ע"י tools/make-world3d.py (נתוני גובה: AWS Terrain Tiles + צבעוניות מוערכת) – אל תערוך ידנית. נטען עצלנית ע"י WORLDT.load(); base64 גולמי בלי data: (נטפרי). */\nwindow.WORLD3D_DATA='
            + json.dumps(out) + ';\n')
    if len(text.encode('utf8')) <= TARGET: break
open(os.path.join(ROOT, 'src', 'world3d_data.js'), 'w', encoding='utf8', newline='\n').write(text)
print('height grid %dx%d png %d KB | texture %dx%d webp q%d %d KB | file %d KB' % (HW, HH, len(pb) // 1024, nx, ny, q, len(tb) // 1024, len(text.encode('utf8')) // 1024))
if PREVIEW:
    Image.open(io.BytesIO(tb)).convert('RGB').save(PREVIEW)
    print('preview', PREVIEW)
