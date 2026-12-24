"""Roads for the 3D maps, step 2: writes assets/js/data/geo.js.

    python3 tools/map-data/make-geo.py WORK/routes.json WORK/dem.npy assets/js/data/geo.js

The places list below is what the maps label; places with no road (Laya,
Lhuentse, the peaks) are given by hand.
"""
import sys, json, math
import numpy as np
routes, dem_npy, out = sys.argv[1], sys.argv[2], sys.argv[3]
R = json.load(open(routes))
dem = np.load(dem_npy)
H, W = dem.shape
WEST, EAST, SOUTH, NORTH = 88.2, 92.2, 26.2, 28.4
def elev(lat, lon):
    x = (lon - WEST) / (EAST - WEST) * W - .5; y = (NORTH - lat) / (NORTH - SOUTH) * H - .5
    x0, y0 = int(math.floor(x)), int(math.floor(y)); fx, fy = x - x0, y - y0
    g = lambda j, i: float(dem[min(max(j, 0), H - 1), min(max(i, 0), W - 1)])
    return g(y0, x0) * (1 - fx) * (1 - fy) + g(y0, x0 + 1) * fx * (1 - fy) + g(y0 + 1, x0) * (1 - fx) * fy + g(y0 + 1, x0 + 1) * fx * fy

def enc(pts):  # Google polyline, 1e5
    out, plat, plon = [], 0, 0
    for la, lo in pts:
        ila, ilo = int(round(la * 1e5)), int(round(lo * 1e5))
        for d in (ila - plat, ilo - plon):
            v = ~(d << 1) if d < 0 else d << 1
            while v >= 0x20:
                out.append(chr((0x20 | (v & 0x1f)) + 63)); v >>= 5
            out.append(chr(v + 63))
        plat, plon = ila, ilo
    return ''.join(out)

def highest(seg):
    pts = R['segs'][seg]['pts']
    best = max(pts, key=lambda p: elev(*p))
    return best, elev(*best)

pele, pe = highest('phobjikha|trongsa'); yot, ye = highest('trongsa|bumthang'); chele, ce = highest('chelela|haa')
print('Pele La', pele, round(pe), ' Yotong La', yot, round(ye), ' Chele La', chele, round(ce))
P = R['places']
places = {
  # name, lat, lon, altitude shown (m), kind
  'paro': ['Paro', *P['paro'], 2200, 'town'], 'thimphu': ['Thimphu', *P['thimphu'], 2320, 'town'],
  'dochula': ['Dochula', *P['dochula'], 3100, 'pass'], 'punakha': ['Punakha', *P['punakha'], 1250, 'town'],
  'wangdue': ['Wangdue', *P['wangdue'], 1350, 'town'], 'phobjikha': ['Phobjikha', *P['phobjikha'], 2900, 'town'],
  'pelela': ['Pele La', *pele, 3420, 'pass'], 'trongsa': ['Trongsa', *P['trongsa'], 2200, 'town'],
  'yotongla': ['Yotong La', *yot, 3425, 'pass'], 'bumthang': ['Bumthang', *P['bumthang'], 2600, 'town'],
  'haa': ['Haa', *P['haa'], 2700, 'town'], 'chelela': ['Chele La', *chele, 3988, 'pass'],
  'paroairport': ['Paro airport', *P['paroairport'], 2235, 'air'], 'taktsang': ['Tiger’s Nest', 27.4920, 89.3633, 3120, 'sight'],
  'phuentsholing': ['Phuentsholing', *P['phuentsholing'], 300, 'border'], 'hasimara': ['Hasimara', *P['hasimara'], 120, 'rail'],
  'bagdogra': ['Bagdogra', *P['bagdogra'], 130, 'air'], 'njp': ['New Jalpaiguri', *P['njp'], 120, 'rail'],
  'changrabandha': ['Changrabandha', *P['changrabandha'], 70, 'border'], 'ura': ['Ura', *P['ura'], 3100, 'town'],
  'mongar': ['Mongar', *P['mongar'], 1600, 'town'], 'trashigang': ['Trashigang', *P['trashigang'], 1100, 'town'],
  'lhuentse': ['Lhuentse', 27.6679, 91.1839, 1500, 'town'], 'laya': ['Laya', 28.0667, 89.7, 3800, 'town'],
  'gelephu': ['Gelephu', 26.8706, 90.4850, 250, 'border'], 'samdrupjongkhar': ['Samdrup Jongkhar', 26.8000, 91.5050, 200, 'border'],
  'jomolhari': ['Jomolhari', 27.8269, 89.2717, 7326, 'peak'], 'gangkhar': ['Gangkhar Puensum', 28.0470, 90.4560, 7570, 'peak'],
}
segs = {k: enc(v['pts']) for k, v in R['segs'].items()}
kms = {k: v['km'] for k, v in R['segs'].items()}
with open(out, 'w') as f:
    f.write("/* =============================================================================\n"
            "   Nature Tours and Travels Paro: places and roads for the 3D maps\n"
            "   places: key -> [name, latitude, longitude, altitude shown in metres, kind].\n"
            "   segs: the road between two places, 'from|to', as a Google-encoded polyline\n"
            "   (precision 1e-5), traced along OpenStreetMap roads (© OpenStreetMap\n"
            "   contributors, ODbL) by tools/map-data/make-geo.py. km: the length of each road.\n"
            "   A trip's map joins the roads between the places in its route, in order;\n"
            "   assets/js/three/terrain.js looks a road up in either direction.\n"
            "   ========================================================================== */\n"
            "window.AC = window.AC || {};\n"
            "window.AC.GEO = {\n  places: {\n")
    f.write(',\n'.join(f"    {k}: {json.dumps(v, ensure_ascii=False)}" for k, v in places.items()))
    f.write("\n  },\n  km: " + json.dumps(kms, separators=(',', ':')) + ",\n  segs: {\n")
    f.write(',\n'.join(f"    '{k}': {json.dumps(v)}" for k, v in segs.items()))
    f.write("\n  }\n};\n")
