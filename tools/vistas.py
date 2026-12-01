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
    html = foto_en_padre(html, r'<span[^>]*>\[FOTO HERO[^<]*</span>', "hero.imagen", ' video="{{ hero.video }}" degradado')
    html = sub(html, r'(<div style="width: 100%; max-width: 1360px; margin: 0 auto; padding: 0 \d+px 80px)', r'\1; position: relative', regex=True)
    html = sub(html, "COLLECTION TOUR", "{{ hero.etiqueta }}")
    if "ABRIL 2027 · Plazas limitadas" in html:
        html = sub(html, "ABRIL 2027 · Plazas limitadas", "{{ hero.meta }}")
    html = sub(html, "TOKYO<br>DRIFT", "{{ hero.titulo }}")
    html = sub(html, "Varios días cruzando el Atlas en caravana. Hoteles, rutas y asistencia incluidos para los Sixters.", "{{ hero.texto }}")
    html = sub(html, r'href="Tour(?:Movil)?\.dc\.html"(\s+style="height: 52px)', r'href="{{ hero.href }}"\1', regex=True)
    html = sub(html, "[LOGO MAIN SPONSOR]", '<x-logo src="{{ main.logo }}" nombre="{{ main.nombre }}"></x-logo>')
    html = sub(html, r'(as="l"[\s\S]*?)\[LOGO\]', r'\1<x-logo src="{{ l.logo }}" nombre="{{ l.nombre }}"></x-logo>', regex=True)
    html = foto_en_padre(html, r'<span[^>]*>\[PÓSTER TOUR\]</span>', "t.poster")
    html = foto_en_padre(html, r'<span[^>]*>\[PÓSTER RUTA\]</span>', "r.poster")
    html = foto_en_padre(html, r'<span[^>]*>\[FOTO DESTACADA\]</span>', "destacado.foto")
    html = sub(html, "Gala 20 aniversario", "{{ destacado.titulo }}")
    html = sub(html, "[FECHA] · [N] fotos", "{{ destacado.meta }}")
    html = sub(html, r'(<div style="grid-column: span 2; grid-row: span 2; border-radius: 0; background: #DADDE0; display: flex)', r'\1; position: relative; overflow: hidden', regex=True)
    html = sub(html, r'(<span style="font-size: 20px; font-weight: 800)', r'\1; position: relative', regex=True)
    html = sub(html, '<a href="#media" style="border-radius: 0; background: #E6E8EA', '<a href="{{ g.href }}" style="border-radius: 0; background: #E6E8EA')
    html = sub(html, r'(as="n"[\s\S]*?<a href=")[^"]*(")', r'\1{{ n.href }}\2', regex=True)
    html = foto_en_padre(html, r'<span[^>]*>\[FOTO NOTICIA\]</span>', "n.foto")
    html = sub(html, r'(\{\{ n\.cat \}\}</span>\s*<span[^>]*>)\[FECHA\]', r'\1{{ n.fecha }}', regex=True)
    return html


VISTAS = [
    ("Main.dc.html", "HomeEscritorio", "home-escritorio.tsx", home),
    ("MainMovil.dc.html", "HomeMovil", "home-movil.tsx", home),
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
