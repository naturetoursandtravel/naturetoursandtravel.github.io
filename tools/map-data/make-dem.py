"""Elevation for the 3D maps: writes assets/js/data/dem.js.

    python3 tools/map-data/make-dem.py WORK/tiles assets/js/data/dem.js WORK/dem-preview.png 512 317 4

WORK/tiles holds the Terrarium tiles fetch.sh downloads (zoom 9, x 381-387,
y 213-217). The last three numbers are the grid width, height and the height
step in metres; 512 317 4 is what the site uses (about 160 KB). It also writes
a hillshade preview and WORK/dem.npy, which make-geo.py reads.
"""
import os, sys, math, zlib, base64, json
import numpy as np
from PIL import Image

tiles_dir, out_js, out_png = sys.argv[1], sys.argv[2], sys.argv[3]
Z, X0, X1, Y0, Y1 = 9, 381, 387, 213, 217
W, H = 640, 396
WEST, EAST, SOUTH, NORTH = 88.2, 92.2, 26.2, 28.4

nx, ny = X1 - X0 + 1, Y1 - Y0 + 1
mos = np.zeros((ny * 256, nx * 256), dtype=np.float32)
for x in range(X0, X1 + 1):
    for y in range(Y0, Y1 + 1):
        a = np.asarray(Image.open(f"{tiles_dir}/t_{x}_{y}.png").convert('RGB'), dtype=np.float32)
        e = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        mos[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = e

# light 3x3 box blur, so the coarser output grid doesn't alias
p = np.pad(mos, 1, mode='edge')
mos = sum(p[dy:dy + mos.shape[0], dx:dx + mos.shape[1]] for dy in range(3) for dx in range(3)) / 9

def merc(lon, lat):
    n = 2 ** Z * 256
    px = (lon + 180) / 360 * n
    la = np.radians(lat)
    py = (1 - np.log(np.tan(la) + 1 / np.cos(la)) / math.pi) / 2 * n
    return px - X0 * 256, py - Y0 * 256

lons = WEST + (np.arange(W) + .5) / W * (EAST - WEST)
lats = NORTH - (np.arange(H) + .5) / H * (NORTH - SOUTH)
LON, LAT = np.meshgrid(lons, lats)
mx, my = merc(LON, LAT)
x0 = np.floor(mx).astype(int); y0 = np.floor(my).astype(int)
fx = mx - x0; fy = my - y0
def g(yy, xx): return mos[np.clip(yy, 0, mos.shape[0] - 1), np.clip(xx, 0, mos.shape[1] - 1)]
dem = (g(y0, x0) * (1 - fx) * (1 - fy) + g(y0, x0 + 1) * fx * (1 - fy) + g(y0 + 1, x0) * (1 - fx) * fy + g(y0 + 1, x0 + 1) * fx * fy)
dem = np.clip(np.round(dem), 0, 9000).astype(np.uint16)

def at(lat, lon):
    i = int((lon - WEST) / (EAST - WEST) * W); j = int((NORTH - lat) / (NORTH - SOUTH) * H)
    return int(dem[j, i])
checks = {'Paro town': (27.4305, 89.4133), 'Thimphu': (27.4728, 89.6390), 'Dochula': (27.4905, 89.7495),
          'Punakha Dzong': (27.5822, 89.8634), 'Gangtey': (27.4697, 90.1633), 'Trongsa': (27.4994, 90.5069),
          'Jakar': (27.5492, 90.7525), 'Phuentsholing': (26.8516, 89.3884), 'Bagdogra': (26.6812, 88.3286),
          'Jomolhari pk': (27.8269, 89.2717), 'Gangkhar Puensum pk': (28.0470, 90.4560), 'Chele La': (27.3720, 89.3440)}
for k, (la, lo) in checks.items(): print(f"{k:22s} {at(la, lo):5d} m")
j, i = np.unravel_index(np.argmax(dem), dem.shape)
print('max', dem.max(), 'at lat', round(float(lats[j]), 3), 'lon', round(float(lons[i]), 3), ' min', dem.min())

# encode: gradient predictor (left + up - upleft) on Q-metre steps, zigzag, LEB128 varints, zlib
def encode(dem, Q):
    v = np.round(dem.astype(np.int64) / Q).astype(np.int64)
    pred = np.zeros_like(v)
    pred[0, 1:] = v[0, :-1]
    pred[1:, 0] = v[:-1, 0]
    pred[1:, 1:] = v[1:, :-1] + v[:-1, 1:] - v[:-1, :-1]
    r = (v - pred).ravel()
    zz = np.where(r >= 0, r * 2, -r * 2 - 1)
    out = bytearray()
    for n in zz.tolist():
        while n >= 0x80:
            out.append((n & 0x7F) | 0x80); n >>= 7
        out.append(n)
    return zlib.compress(bytes(out), 9)

def resample(Wn, Hn):
    lons = WEST + (np.arange(Wn) + .5) / Wn * (EAST - WEST)
    lats = NORTH - (np.arange(Hn) + .5) / Hn * (NORTH - SOUTH)
    LON, LAT = np.meshgrid(lons, lats)
    mx, my = merc(LON, LAT)
    x0 = np.floor(mx).astype(int); y0 = np.floor(my).astype(int)
    fx = mx - x0; fy = my - y0
    d = (g(y0, x0) * (1 - fx) * (1 - fy) + g(y0, x0 + 1) * fx * (1 - fy) + g(y0 + 1, x0) * (1 - fx) * fy + g(y0 + 1, x0 + 1) * fx * fy)
    return np.clip(np.round(d), 0, 9000).astype(np.uint16)

for (Wn, Hn, Q) in [(640, 396, 4), (512, 317, 4), (512, 317, 8), (480, 297, 4), (448, 277, 4)]:
    z = encode(resample(Wn, Hn), Q)
    print(f'{Wn}x{Hn} Q{Q}: zlib {len(z)}  b64 {len(base64.b64encode(z))}')

W, H, Q = int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
dem = resample(W, H)
z = encode(dem, Q)
b64 = base64.b64encode(z).decode()
print('chosen', W, H, Q, 'b64', len(b64))
with open(out_js, 'w') as f:
    f.write("/* =============================================================================\n"
            "   Nature Tours and Travels Paro: elevation for the 3D maps\n"
            f"   Bhutan and the plains to the south, {WEST}-{EAST} E, {SOUTH}-{NORTH} N, on a\n"
            f"   {W} x {H} grid (about {395.7 / W * 1000:.0f} m a cell), north at the top, in steps of {Q} m.\n"
            "   Each cell is stored as its difference from left + up - up-left, zigzag-encoded\n"
            "   as variable-length bytes, then zlib-compressed and base64-encoded;\n"
            "   assets/js/three/terrain.js decodes it. Made by tools/map-data/make-dem.py from SRTM\n"
            "   elevation data (NASA) in the Mapzen / AWS Terrain Tiles. Regenerate it with\n"
            "   that script; don't edit by hand.\n"
            "   ========================================================================== */\n"
            "window.AC = window.AC || {};\n"
            f"window.AC.DEM = {{ w: {W}, h: {H}, q: {Q}, west: {WEST}, east: {EAST}, south: {SOUTH}, north: {NORTH}, max: {int(dem.max())},\n"
            f"  data: '{b64}' }};\n")
# preview: hillshade
gy, gx = np.gradient(dem.astype(np.float32))
shade = np.clip(0.6 + (-gx + gy) * 0.004, 0, 1)
Image.fromarray((shade * 255).astype(np.uint8)).save(out_png)
np.save(os.path.join(os.path.dirname(out_png) or '.', 'dem.npy'), dem)
