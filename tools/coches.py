import json, re, collections, unicodedata, sys
s = open('/tmp/vdb/m/package/dist/data.js').read()
a = s.index('const data = ') + len('const data = ')
d, _ = json.JSONDecoder().raw_decode(s[a:])
src = [x['source_id'] for x in d['sources']]
BUENAS = {'uk-dft-vehicle-licensing', 'au-gvg', 'malaysia-jpj-registrations', 'nhtsa-vpic', 'manufacturer-reviewed',
          'manufacturer-reviewed-catalog', 'fueleconomy-maserati-us', 'senatran-br-renavam'}
mascara = sum(1 << i for i, x in enumerate(src) if x in BUENAS)
mk = {m['make_id']: m['make_name'] for m in d['makes']}
mn = d['modelNames']

SIGLAS = {'BMW', 'MG', 'DS', 'GMC', 'RAM', 'SEAT', 'BYD', 'KTM', 'TVR', 'AC', 'NIO', 'GAC', 'JAC', 'BAIC', 'FAW', 'SSANGYONG', 'XPENG', 'LEVC', 'MINI', 'GWM', 'VW'}
ESPECIAL = {'MERCEDES-BENZ': 'Mercedes-Benz', 'MERCEDES BENZ': 'Mercedes-Benz', 'MCLAREN': 'McLaren', 'ROLLS ROYCE': 'Rolls-Royce', 'ROLLS-ROYCE': 'Rolls-Royce',
            'SSANGYONG': 'SsangYong', 'DELOREAN': 'DeLorean', 'MINI': 'MINI', 'XPENG': 'XPeng', 'NIO': 'NIO', 'MERCEDES-AMG': 'Mercedes-AMG',
            'LYNK & CO': 'Lynk & Co', 'DE TOMASO': 'De Tomaso', 'ALPINA': 'Alpina', 'KOENIGSEGG': 'Koenigsegg', 'GUMPERT': 'Gumpert'}
MALAS_MARCAS = re.compile(r'^\d|UNKNOWN|MISC|KIT CAR|^OTHER|HOMEMADE|REPLICA|TRAILER|CUSTOM', re.I)

def nombre_marca(n):
    n = n.strip()
    if n.upper() in ESPECIAL: return ESPECIAL[n.upper()]
    if n.upper() in SIGLAS: return n.upper()
    return ' '.join('-'.join(p[:1].upper() + p[1:].lower() for p in w.split('-')) for w in n.split())

RUIDO = re.compile(r'\b(U9|E2|S-A|TL|AUTOMA-TIC|ED|SA|MHEV|LEGACY|PREMIER|EDITION|AUTO|TSI\w*|CP|LN|TCH|EQ TCH|E AUTO)\b|\d\.\d\.|AUTOMOTIVE', re.I)
def bonito(m):
    if m != m.upper(): return m  # ya viene con mayúsculas y minúsculas
    out = []
    for w in m.split():
        if any(c.isdigit() for c in w) or len(w) <= 3: out.append(w)
        else: out.append('-'.join(p[:1] + p[1:].lower() for p in w.split('-')))
    return ' '.join(out)
clave = lambda x: re.sub(r'[\s\-_/.]+', '', unicodedata.normalize('NFKD', x).encode('ascii', 'ignore').decode().lower())

marcas = collections.defaultdict(dict)  # marca -> clave -> nombre
for r in d['models']:
    if r[4] not in (2, 7) or not (r[5] & mascara): continue
    marca = mk.get(r[1], '')
    if not marca or MALAS_MARCAS.search(marca): continue
    nm = mn[r[3]].strip()
    if not nm or len(nm) > 32 or len(nm.split()) > 4 or RUIDO.search(nm) or clave(nm) == clave(marca): continue
    nb = nombre_marca(marca)
    k = clave(nm)
    prev = marcas[nb].get(k)
    cand = bonito(nm)
    # preferimos la forma con mayúsculas y minúsculas (la del fabricante)
    if prev is None or (prev == prev.upper() and cand != cand.upper()):
        marcas[nb][k] = cand
res = {m: sorted(v.values(), key=lambda x: (re.sub(r'\d+', lambda g: g.group().zfill(5), x.lower()))) for m, v in marcas.items() if v}
print(len(res), sum(len(v) for v in res.values()), file=sys.stderr)
json.dump(res, open('/home/claude/coches/coches.json', 'w'), ensure_ascii=False)
