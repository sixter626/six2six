"""Genera las vistas React de la web a partir de los artboards del canvas, con los datos enlazados.

Uso: python3 tools/vistas.py DIR_ARTBOARDS
Cada vista: (artboard, componente, salida, sustituciones sobre el HTML antes de convertir).
"""
import os
import re
import subprocess
import sys

DIR = sys.argv[1]
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAL = os.path.join(RAIZ, "apps/web/src/vistas")


def foto_en_padre(html, patron_span, src, extra=""):
    """Quita el span-placeholder y pone <x-foto> como primer hijo de su elemento padre."""
    while True:
        m = re.search(patron_span, html)
        if not m:
            return html
        ini = m.start()
        # buscar la etiqueta de apertura del padre hacia atrás
        prof = 0
        pos = ini
        while True:
            pos = html.rfind("<", 0, pos)
            frag = html[pos:html.index(">", pos) + 1]
            if frag.startswith("</"):
                prof += 1
            elif not frag.endswith("/>") and not re.match(r"<(br|img|input|path|polygon)\b", frag):
                if prof == 0:
                    break
                prof -= 1
        fin_padre = html.index(">", pos) + 1
        html = html[:ini] + html[m.end():]
        html = html[:fin_padre] + f'<x-foto src="{{{{ {src} }}}}"{extra}></x-foto>' + html[fin_padre:]


def sub(html, viejo, nuevo, regex=False, n=None):
    if regex:
        html2, k = re.subn(viejo, nuevo, html)
    else:
        k = html.count(viejo)
        html2 = html.replace(viejo, nuevo)
    if k == 0 or (n is not None and k != n):
        raise SystemExit(f"Sustitución no encontrada ({k}): {viejo[:80]}")
    return html2


def home(html):
    html = foto_en_padre(html, r'<span[^>]*>\[FOTO HERO[^<]*</span>', "hero.imagen", ' video="{{ hero.video }}" posicion="{{ hero.posicion }}" capa="{{ hero.capa }}" degradado')
    html = sub(html, r'(<div style="width: 100%; max-width: (?:1360px; margin: 0 auto|none); padding: 0 \d+px 80px)', r'\1; position: relative', regex=True)
    html = sub(html, r'(<span style="font-size: 11px; font-weight: 600; letter-spacing: 0.14em; padding: 5px 10px; border-radius: 999px; border: 1px solid rgba\(255,255,255,0.8\)[^>]*>)COLLECTION TOUR</span>',
               r'<sc-if value="{{ hero.etiqueta }}">\1{{ hero.etiqueta }}</span></sc-if>', regex=True)
    if "ABRIL 2027 · Plazas limitadas" in html:
        html = sub(html, "ABRIL 2027 · Plazas limitadas", "{{ hero.meta }}")
    html = sub(html, "TOKYO<br>DRIFT", "{{ hero.titulo }}")
    html = sub(html, "Varios días cruzando el Atlas en caravana. Hoteles, rutas y asistencia incluidos para los Sixters.", "{{ hero.texto }}")
    html = sub(html, r'href="Tour(?:Movil)?\.dc\.html"(\s+style="height: 52px)', r'href="{{ hero.href }}"\1', regex=True)
    html = sub(html, "Ver evento</a>", "{{ hero.cta }}</a>", n=1)
    html = sub(html, r'(<a href="\{\{ hero\.href \}\}"[\s\S]*?</a>)', r'<sc-if value="{{ hero.cta }}">\1</sc-if>', regex=True)
    # Shop: productos leídos de Shopify, sin descuento ni nota al pie
    html = sub(html, r'\s*<span[^>]*>Miembros: \[DESCUENTO\]% con tu código</span>', "", regex=True)
    html = sub(html, r'\s*<span[^>]*>Productos, precios y stock se cargan[^<]*</span>', "", regex=True)
    html = sub(html, '<a href="#shop" style="display: flex', '<a href="{{ p.href }}" target="_blank" rel="noopener" style="display: flex')
    html = sub(html, '<a href="#shop" style="font-size: 14px; font-weight: 700', '<a href="{{ tienda }}" target="_blank" rel="noopener" style="font-size: 14px; font-weight: 700')
    html = sub(html, r'aspect-ratio: 3 / 4(; border-radius: 10px; background: #(?:F3F4F5|1A1B1D); display: flex; align-items: center; justify-content: center">\s*<span[^>]*>\[FOTO PRODUCTO\])', r'aspect-ratio: 3 / 4; overflow: hidden\1', regex=True)
    html = foto_en_padre(html, r'<span[^>]*>\[FOTO PRODUCTO\]</span>', "p.foto")
    html = sub(html, r'<span style="font-size: 1[56]px; font-weight: 700[^"]*">\{\{ p\.nombre \}\}</span>', '<span style="font-size: 13px; font-weight: 600; line-height: 1.35">{{ p.nombre }}</span>', regex=True)
    html = sub(html, r'<span style="font-size: 1[56]px; font-weight: 700; white-space: nowrap">\[PRECIO\] €</span>', '<span style="font-size: 13px; font-weight: 600; white-space: nowrap; color: #9AA0A6">[PRECIO] €</span>', regex=True)
    html = sub(html, "[PRECIO] €", "{{ p.precio }}")
    html = sub(html, r'(<!-- SHOP[^>]*-->\s*)(<section[\s\S]*?</section>)', r'\1<sc-if value="{{ hayProductos }}">\2</sc-if>', regex=True)
    # Hazte Sixter: enlaces de la app en cada tienda (panel)
    html = sub(html, 'href="#app-ios"', 'href="{{ app.ios }}" target="_blank" rel="noopener"')
    html = sub(html, 'href="#app-android"', 'href="{{ app.android }}" target="_blank" rel="noopener"')
    html = sub(html, '/_blob/9ebb6f92b7b0cdb5e4a114e363214199', '/tiendas/app-store.png')
    html = sub(html, '/_blob/6f88d9360110a1705bb31be9f5c8b5e7', '/tiendas/google-play.png')
    html = sub(html, '/_blob/ca75c93ab84b829de5611b1ab4a67c46', '/20-anos.svg')
    # Historia (20 años recorriendo Europa): foto subida desde el panel
    html = sub(html, r'(<div style=")([^"]*">\s*<span[^>]*>\[FOTO HISTÓRICA · PRIMER EVENTO 2006\]</span>)', r'\1position: relative; overflow: hidden; \2', regex=True)
    html = foto_en_padre(html, r'<span[^>]*>\[FOTO HISTÓRICA · PRIMER EVENTO 2006\]</span>', "historia.foto", ' posicion="{{ historia.posicion }}"')
    # Instagram: últimas publicaciones del feed (Behold)
    html = sub(html, r'<sc-for list="\{\{ logos \}\}" as="i" hint-placeholder-count="6">\s*<div style="aspect-ratio: 3 / 4; border-radius: 10px; background: #(?:DADDE0|1A1B1D)"></div>',
               '<sc-for list="{{ instagram }}" as="i" hint-placeholder-count="6"><a href="{{ i.href }}" target="_blank" rel="noopener" aria-label="{{ i.alt }}" style="position: relative; overflow: hidden; display: block; aspect-ratio: 3 / 4; border-radius: 10px; background: #DADDE0"><x-foto src="{{ i.foto }}"></x-foto></a>', regex=True)
    html = sub(html, '<a href="#instagram" style="font-size: 14px', '<a href="https://www.instagram.com/6to6motor/" target="_blank" rel="noopener" style="font-size: 14px')
    # 6TO6TV: vídeo destacado (panel) + Shorts del canal (automáticos)
    html = sub(html, r'<a href="#tv" style="position: relative; display: block; aspect-ratio: 16 / 9;([^"]*)">\s*<span[^>]*>\[VÍDEO DESTACADO · ENLACE DE YOUTUBE\]</span>',
               r'<a href="{{ tv.url }}" data-youtube="{{ tv.id }}" target="_blank" rel="noopener" aria-label="Reproducir {{ tv.titulo }}" style="position: relative; display: block; aspect-ratio: 16 / 9;\1"><x-foto src="{{ tv.foto }}" degradado ampliar></x-foto>', regex=True)
    html = sub(html, "Título del vídeo destacado", "{{ tv.titulo }}")
    # los 4 Shorts de muestra pasan a ser una lista
    m = re.search(r'(<a href="#tv" style="position: relative; display: block; (?:flex: 0 0 150px; scroll-snap-align: start; )?aspect-ratio: 9 / 16;[\s\S]*?</a>)(\s*<a href="#tv" style="position: relative; display: block; (?:flex: 0 0 150px; scroll-snap-align: start; )?aspect-ratio: 9 / 16;[\s\S]*?</a>){3}', html)
    assert m, "shorts"
    plantilla = m.group(1)
    plantilla = re.sub(r'^<a href="#tv" style="', '<a href="{{ s.url }}" data-youtube="{{ s.id }}" target="_blank" rel="noopener" aria-label="Reproducir {{ s.titulo }}" style="', plantilla)
    plantilla = plantilla.replace('<span style="position: absolute; left: 12px; top: 12px;', '<x-foto src="{{ s.foto }}" degradado></x-foto><span style="position: absolute; left: 12px; top: 12px;', 1)
    plantilla = re.sub(r'\[SHORT 1 · ÚLTIMOS DEL CANAL\]', '{{ s.titulo }}', plantilla)
    html = html[:m.start()] + '<sc-for list="{{ shorts }}" as="s" hint-placeholder-count="4">' + plantilla + '</sc-for>' + html[m.end():]
    html = sub(html, r'(<!-- 6TO6TV -->\s*)(<section[\s\S]*?</section>)', r'\1<sc-if value="{{ tv.hay }}">\2</sc-if>', regex=True)
    html = sub(html, "[LOGO MAIN SPONSOR]", '<x-logo src="{{ main.logo }}" nombre="{{ main.nombre }}"></x-logo>')
    html = sub(html, r'(as="l"[\s\S]*?)\[LOGO\]', r'\1<x-logo src="{{ l.logo }}" nombre="{{ l.nombre }}"></x-logo>', regex=True)
    html = foto_en_padre(html, r'<span[^>]*>\[PÓSTER TOUR\]</span>', "t.poster")
    html = foto_en_padre(html, r'<span[^>]*>\[PÓSTER RUTA\]</span>', "r.poster")
    html = foto_en_padre(html, r'<span[^>]*>\[FOTO DESTACADA\]</span>', "destacado.foto")
    html = sub(html, "Gala 20 aniversario", "{{ destacado.titulo }}")
    html = sub(html, "[FECHA] · [N] fotos", "{{ destacado.meta }}")
    html = sub(html, r'(<div style="grid-column: span 2; grid-row: span 2; border-radius: 10px; background: #(?:DADDE0|1A1B1D); display: flex)', r'\1; position: relative; overflow: hidden', regex=True)
    html = sub(html, r'(<span style="font-size: 24px; font-weight: 800)', r'\1; position: relative', regex=True)
    html = sub(html, '<span style="font-size: 15px; font-weight: 600; color: #FFFFFF">{{ destacado.meta }}', '<span style="font-size: 15px; font-weight: 600; color: #FFFFFF; position: relative">{{ destacado.meta }}')
    html = sub(html, r'<a href="#media" style="border-radius: 10px; background: (#E6E8EA|#1A1B1D)', r'<a href="{{ g.href }}" style="position: relative; border-radius: 10px; background: \1', regex=True)
    html = sub(html, r'(<a href="\{\{ g\.href \}\}"[^>]*>)(\s*<span style=")([^"]*">\{\{ g\.titulo \}\}</span>\s*<span style=")([^"]*">\{\{ g\.meta \}\}</span>)', r'\1<x-foto src="{{ g.foto }}" degradado></x-foto>\2position: relative; \3position: relative; \4', regex=True)
    html = sub(html, r'(as="n"[\s\S]*?<a href=")[^"]*(")', r'\1{{ n.href }}\2', regex=True)
    html = foto_en_padre(html, r'<span[^>]*>\[FOTO NOTICIA\]</span>', "n.foto")
    html = sub(html, r'(\{\{ n\.cat \}\}</span>\s*<span[^>]*>)\[FECHA\]', r'\1{{ n.fecha }}', regex=True)
    return html


# ---- Paso a fondo negro (se usó para pasar la Home del canvas a negro; se conserva por si hace falta en otras páginas) ----
FONDOS = {"#FFFFFF": "#0B0B0C", "#F3F4F5": "#1A1B1D", "#ECEDEE": "#1A1B1D", "#E6E8EA": "#1A1B1D", "#DADDE0": "#1A1B1D"}
TEXTOS = {"#0B0B0C": "#FFFFFF", "#3C4043": "#C4C7CA", "#4A4F54": "#9AA0A6", "#5F6368": "#9AA0A6"}
LINEAS = {"#0B0B0C": "#FFFFFF", "#E4E6E8": "#2A2C2F", "#ECEDEE": "#2A2C2F", "#DADDE0": "#2A2C2F"}

def oscuro(html):
    def estilo(m):
        st = m.group(1)
        if "border-radius: 999px" in st and "background: #FFFFFF" in st:
            return m.group(0)  # botones y etiquetas blancas se quedan igual
        def rep(mm):
            prop, col = mm.group(1), mm.group(2).upper()
            if prop in ("background", "background-color"):
                return f"{prop}: {FONDOS.get(col, col)}"
            if prop == "color":
                return f"{prop}: {TEXTOS.get(col, col)}"
            return f"{prop}: {mm.group(3)}{LINEAS.get(col, col)}"
        st = re.sub(r'(background-color|background|color): (#[0-9A-Fa-f]{6})', lambda mm: rep(type("M", (), {"group": lambda self, i: [mm.group(0), mm.group(1), mm.group(2), ""][i]})()), st)
        st = re.sub(r'(border(?:-top|-bottom|-left|-right)?): ([^;"]*?)(#[0-9A-Fa-f]{6})', lambda mm: f"{mm.group(1)}: {mm.group(2)}{LINEAS.get(mm.group(3).upper(), mm.group(3))}", st)
        return f'style="{st}"'
    return re.sub(r'style="([^"]*)"', estilo, html)

def cabecera_comun(tsx):
    """Home de escritorio: su <header> se sustituye por la cabecera de la web (la misma en todas las páginas,
    con los desplegables de Europe Tour y Sobre 6to6). La página la pasa en d.cabecera."""
    import re as _re
    nuevo, n = _re.subn(r"\n(\s*)<header style=\{\{ position: \"absolute\"[\s\S]*?</header>", r"\n\1{d.cabecera}", tsx, count=1)
    if n != 1:
        raise SystemExit("No se encontró la cabecera de la Home")
    return nuevo


POST = {"home-escritorio.tsx": cabecera_comun}

VISTAS = [
    ("Main.dc.html", "HomeEscritorio", "home-escritorio.tsx", home),
    ("MainMovil.dc.html", "HomeMovil", "home-movil.tsx", lambda h: sub(home(h), 'list="{{ productos }}"', 'list="{{ productosMovil }}"')),  # en móvil, como mucho 4 productos y siempre en número par
    ("MenuMovil.dc.html", "MenuMovil", "menu-movil.tsx", lambda h: h),
]

os.makedirs(SAL, exist_ok=True)
for art, comp, salida, fn in VISTAS:
    src = os.path.join(DIR, art)
    if not os.path.exists(src):
        print("falta", art)
        continue
    html = open(src, encoding="utf-8").read()
    html = fn(html)
    tmp = f"/tmp/vista-{art}"
    open(tmp, "w", encoding="utf-8").write(html)
    subprocess.run([sys.executable, os.path.join(RAIZ, "tools/dc2tsx.py"), tmp, comp, os.path.join(SAL, salida), os.path.join(RAIZ, "tools/rutas.json")], check=True)
    if salida in POST:
        ruta = os.path.join(SAL, salida)
        texto = POST[salida](open(ruta, encoding="utf-8").read())
        open(ruta, "w", encoding="utf-8").write(texto)
