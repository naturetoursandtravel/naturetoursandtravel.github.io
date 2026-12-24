"""Roads for the 3D maps, step 1: traces each road along OpenStreetMap.

    python3 tools/map-data/route-osm.py WORK/osm WORK/routes.json

WORK/osm holds bt.json, in.json and haa.json from fetch.sh. PL is a point on
the road at each place; PAIRS are the roads to trace. Add a place to both,
then run make-geo.py.
"""
import sys, json, math, heapq
osm_dir, out = sys.argv[1], sys.argv[2]
PL = {  # lat, lon: points on or near the road
  'paro': (27.4305, 89.4133), 'paroairport': (27.4032, 89.4246), 'thimphu': (27.4728, 89.6390),
  'dochula': (27.4905, 89.7495), 'punakha': (27.5822, 89.8634), 'wangdue': (27.4861, 89.8995),
  'phobjikha': (27.4697, 90.1633), 'trongsa': (27.4994, 90.5069), 'bumthang': (27.5492, 90.7525),
  'haa': (27.3842, 89.2814), 'chelela': (27.3720, 89.3440), 'phuentsholing': (26.8516, 89.3884),
  'hasimara': (26.7494, 89.3575), 'bagdogra': (26.6812, 88.3286), 'siliguri': (26.7271, 88.3953),
  'njp': (26.6833, 88.4449), 'changrabandha': (26.4017, 89.0240), 'ura': (27.4667, 90.9000),
  'mongar': (27.2747, 91.2396), 'trashigang': (27.3333, 91.5536), 'chuzom': (27.3330, 89.5340),
}
PAIRS = [('paro','thimphu'),('thimphu','dochula'),('dochula','punakha'),('punakha','wangdue'),('wangdue','phobjikha'),
         ('phobjikha','trongsa'),('trongsa','bumthang'),('paro','chelela'),('chelela','haa'),('haa','paro'),
         ('thimphu','punakha'),('punakha','phobjikha'),('paro','paroairport'),('bumthang','ura'),('ura','mongar'),
         ('mongar','trashigang'),('haa','thimphu'),('phuentsholing','thimphu'),('phuentsholing','paro'),
         ('bagdogra','phuentsholing'),('njp','phuentsholing'),('hasimara','phuentsholing'),('changrabandha','phuentsholing'),
         ('dochula','wangdue'),('thimphu','paro')]
W = {'trunk': 1.0, 'trunk_link': 1.0, 'motorway': 1.0, 'primary': 1.0, 'primary_link': 1.0, 'secondary': 1.15, 'tertiary': 1.4, 'unclassified': 1.6, 'residential': 2.0, 'road': 2.0, 'track': 3.0}

def hav(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))

coord, adj = {}, {}
for f in ('bt.json', 'in.json', 'haa.json'):
    for el in json.load(open(f'{osm_dir}/{f}'))['elements']:
        if el.get('type') != 'way' or 'geometry' not in el: continue
        w = W.get(el.get('tags', {}).get('highway'), 1.5)
        ids, geo = el['nodes'], el['geometry']
        for nid, g in zip(ids, geo): coord[nid] = (g['lat'], g['lon'])
        for a, b in zip(ids, ids[1:]):
            d = hav(coord[a], coord[b])
            adj.setdefault(a, []).append((b, d, d * w)); adj.setdefault(b, []).append((a, d, d * w))

def nearest(p):
    best = min(adj, key=lambda n: (coord[n][0] - p[0]) ** 2 + ((coord[n][1] - p[1]) * 0.89) ** 2)
    return best, hav(coord[best], p)

snap = {}
for k, p in PL.items():
    n, d = nearest(p); snap[k] = n
    if d > 2: print(f'  ! {k} snapped {d:.1f} km away')

def route(a, b):
    s, t = snap[a], snap[b]
    dist, prev, km = {s: 0}, {}, {s: 0}
    pq = [(0, s)]
    while pq:
        c, u = heapq.heappop(pq)
        if u == t: break
        if c > dist[u]: continue
        for v, d, wd in adj[u]:
            nc = c + wd
            if nc < dist.get(v, 1e18):
                dist[v] = nc; prev[v] = u; km[v] = km[u] + d; heapq.heappush(pq, (nc, v))
    if t not in prev and s != t: return None, None
    path = [t]
    while path[-1] != s: path.append(prev[path[-1]])
    return [coord[n] for n in reversed(path)], km[t]

def simplify(pts, tol):
    if len(pts) < 3: return pts
    # project to km
    P = [((p[1] - 90) * 98.9, (p[0] - 27.3) * 110.9) for p in pts]
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        ax, ay = P[i]; bx, by = P[j]; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy) or 1e-9
        mi, md = -1, 0
        for k in range(i + 1, j):
            d = abs(dy * (P[k][0] - ax) - dx * (P[k][1] - ay)) / L
            if d > md: mi, md = k, d
        if md > tol: keep[mi] = True; stack += [(i, mi), (mi, j)]
    return [p for p, k in zip(pts, keep) if k]

segs = {}
for a, b in PAIRS:
    pts, km = route(a, b)
    if not pts: print(f'  ! no route {a} -> {b}'); continue
    sp = simplify(pts, 0.12)
    segs[f'{a}|{b}'] = {'km': round(km), 'pts': [[round(p[0], 4), round(p[1], 4)] for p in sp]}
    print(f'{a:14s} -> {b:14s} {km:6.1f} km  {len(pts):5d} -> {len(sp):4d} pts')
json.dump({'places': PL, 'segs': segs}, open(out, 'w'), separators=(',', ':'))
