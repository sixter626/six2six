"""Convierte un artboard .dc.html del canvas de diseño en un componente React (TSX) fiel.

Uso: python3 tools/dc2tsx.py ENTRADA.dc.html NombreComponente SALIDA.tsx RUTAS.json

- Mantiene la maquetación y los estilos en línea tal cual.
- Los huecos {{ x }} pasan a leerse de la prop `d` (datos reales que da la página).
- <sc-for> y <sc-if> pasan a .map() y condicionales.
- Los enlaces entre artboards se traducen a rutas de la web con RUTAS.json.
"""
import json
import re
import sys
from html.parser import HTMLParser

VOID = {"br", "img", "input", "meta", "link", "hr", "source", "area", "col", "wbr"}
SVG_CASE = {
    "viewbox": "viewBox", "preserveaspectratio": "preserveAspectRatio", "gradientunits": "gradientUnits",
    "gradienttransform": "gradientTransform", "patternunits": "patternUnits", "clippathunits": "clipPathUnits",
    "stddeviation": "stdDeviation", "textlength": "textLength", "lengthadjust": "lengthAdjust",
}
RENAME = {"class": "className", "for": "htmlFor", "tabindex": "tabIndex", "readonly": "readOnly", "maxlength": "maxLength",
          "minlength": "minLength", "autocomplete": "autoComplete", "autofocus": "autoFocus", "colspan": "colSpan",
          "rowspan": "rowSpan", "srcset": "srcSet", "crossorigin": "crossOrigin", "playsinline": "playsInline",
          "autoplay": "autoPlay", "inputmode": "inputMode", "enterkeyhint": "enterKeyHint", "datetime": "dateTime",
          "allowfullscreen": "allowFullScreen", "frameborder": "frameBorder", "referrerpolicy": "referrerPolicy"}
EVENTS = {"onclick": "onClick", "onchange": "onChange", "onsubmit": "onSubmit", "oninput": "onInput"}
HOLE = re.compile(r"\{\{\s*([^}]+?)\s*\}\}")


class Conv(HTMLParser):
    def __init__(self, rutas):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.loops = []  # nombres de variables de bucle activas
        self.stack = []
        self.rutas = rutas
        self.ind = 2

    # ---------- expresiones ----------
    def expr(self, path):
        path = path.strip()
        if path in ("true", "false", "null") or re.fullmatch(r"-?\d+(\.\d+)?", path) or path.startswith(("'", '"')):
            return path
        if path == "$index":
            return "$index"
        head = path.split(".")[0]
        if head in self.loops:
            return path
        return "d." + path

    def plantilla(self, s):
        """Texto con huecos -> expresión JS (string)."""
        partes = []
        pos = 0
        for m in HOLE.finditer(s):
            if m.start() > pos:
                partes.append(json.dumps(s[pos:m.start()], ensure_ascii=False))
            partes.append(f"String({self.expr(m.group(1))} ?? '')")
            pos = m.end()
        if pos < len(s):
            partes.append(json.dumps(s[pos:], ensure_ascii=False))
        return " + ".join(partes) if partes else '""'

    def valor_attr(self, v):
        m = HOLE.fullmatch(v.strip()) if v is not None else None
        if m:
            return "{" + self.expr(m.group(1)) + "}"
        if v is not None and HOLE.search(v):
            return "{" + self.plantilla(v) + "}"
        return json.dumps(v if v is not None else True, ensure_ascii=False) if v is not None else "{true}"

    def estilo(self, s):
        decls = []
        for d in re.split(r";(?![^(]*\))", s):
            if ":" not in d:
                continue
            k, v = d.split(":", 1)
            k, v = k.strip(), v.strip()
            if not k:
                continue
            if k.startswith("--"):
                key = json.dumps(k)
            else:
                key = re.sub(r"-([a-z])", lambda m: m.group(1).upper(), k)
                if k.startswith("-webkit-"):
                    key = "Webkit" + key[len("Webkit"):] if key.startswith("Webkit") else key
                    key = key[0].upper() + key[1:]
            if HOLE.search(v):
                val = self.plantilla(v)
            else:
                val = json.dumps(v, ensure_ascii=False)
            decls.append(f"{key}: {val}")
        return "{{ " + ", ".join(decls) + " }}"

    def href(self, v):
        if HOLE.search(v):
            return self.valor_attr(v)
        if v.startswith("#") and v in self.rutas:
            return json.dumps(self.rutas[v])
        base, _, hash_ = v.partition("#")
        if base.endswith(".dc.html"):
            dest = self.rutas.get(base, "#")
            if dest.startswith("@item:"):
                if self.loops:
                    return "{" + self.loops[-1] + ".href}"
                dest = dest[len("@item:"):]
            if dest.startswith("{"):
                return dest  # expresión
            return json.dumps(dest + (("#" + hash_) if hash_ and "#" not in dest else ""))
        return json.dumps(v)

    # ---------- emisión ----------
    def w(self, s):
        self.out.append("  " * self.ind + s)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "sc-for":
            lista = HOLE.fullmatch(a.get("list", "").strip())
            var = a.get("as", "item")
            self.w("{(" + (self.expr(lista.group(1)) if lista else "[]") + f" ?? []).map(({var}: any, $index: number) => (")
            self.ind += 1
            self.w("<Fragment key={$index}>")
            self.ind += 1
            self.loops.append(var)
            self.stack.append("sc-for")
            return
        if tag == "sc-if":
            cond = HOLE.fullmatch(a.get("value", "").strip())
            self.w("{(" + (self.expr(cond.group(1)) if cond else "false") + ") ? (")
            self.ind += 1
            self.w("<>")
            self.ind += 1
            self.stack.append("sc-if")
            return
        if tag == "x-foto":
            src = self.expr(HOLE.fullmatch(a["src"].strip()).group(1))
            vid = self.expr(HOLE.fullmatch(a["video"].strip()).group(1)) if a.get("video") else "null"
            pos = self.expr(HOLE.fullmatch(a["posicion"].strip()).group(1)) if a.get("posicion") else None
            img = '{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"' + (f', objectPosition: {pos} || "center"' if pos else "") + (', transform: "scale(1.08)"' if "ampliar" in a else "") + '}'
            deg = ""
            if a.get("capa"):
                capa = self.expr(HOLE.fullmatch(a["capa"].strip()).group(1))
                deg += '{' + capa + ' ? <div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: ' + capa + '}} /> : null}'

            if "degradado" in a:
                deg += '<div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)"}} />'
            foto = src + " ? <><img src={" + src + "} alt=\"\" style={" + img + "} />" + deg + "</> : null"
            if vid != "null":
                foto = vid + " ? <><video src={" + vid + "} autoPlay muted loop playsInline style={" + img + "} />" + deg + "</> : " + foto
            self.w("{" + foto + "}")
            self.stack.append("x-void")
            return
        if tag == "x-logo":
            src = self.expr(HOLE.fullmatch(a["src"].strip()).group(1))
            nom = self.expr(HOLE.fullmatch(a["nombre"].strip()).group(1))
            self.w(f'{{{src} ? <img data-logo="{'color' if 'main' in src else ''}" src={{{src}}} alt={{{nom}}} style={{{{maxHeight: "90%", maxWidth: "92%", objectFit: "contain", filter: "{'none' if 'main' in src else 'brightness(0) invert(1)'}"}}}} /> : {nom}}}')
            self.stack.append("x-void")
            return
        partes = [tag]
        for k, v in attrs:
            if k.startswith("hint-"):
                continue
            if k in EVENTS:
                partes.append(f"{EVENTS[k]}={self.valor_attr(v)}")
                continue
            if k == "style":
                partes.append(f"style={self.estilo(v or '')}")
                continue
            if k == "href" and v is not None:
                partes.append(f"href={self.href(v)}")
                continue
            name = SVG_CASE.get(k) or RENAME.get(k) or k
            if tag == "input" and k == "value":
                name = "defaultValue"
            if tag == "input" and k == "checked":
                name = "defaultChecked"
            if "-" in name and not name.startswith(("aria-", "data-")):
                name = re.sub(r"-([a-z])", lambda m: m.group(1).upper(), name)
            if name == "xmlns:xlink":
                continue
            partes.append(f"{name}={self.valor_attr(v)}")
        if tag in VOID:
            self.w("<" + " ".join(partes) + " />")
        else:
            self.w("<" + " ".join(partes) + ">")
            self.ind += 1
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            return
        top = self.stack.pop()
        if top == "x-void":
            return
        if top == "sc-for":
            self.loops.pop()
            self.ind -= 1
            self.w("</Fragment>")
            self.ind -= 1
            self.w("))}")
            return
        if top == "sc-if":
            self.ind -= 1
            self.w("</>")
            self.ind -= 1
            self.w(") : null}")
            return
        self.ind -= 1
        self.w(f"</{top}>")

    def handle_data(self, data):
        if not data.strip():
            if "\n" in data:
                return
            self.w('{" "}')
            return
        t = re.sub(r"\s*\n\s*", " ", data)
        if HOLE.search(t) or re.search(r"[{}<>'\"`]", t):
            self.w("{" + self.plantilla(t) + "}")
        else:
            lead = " " if t.startswith(" ") else ""
            trail = " " if t.endswith(" ") else ""
            if lead:
                self.w('{" "}')
            self.w(t.strip())
            if trail:
                self.w('{" "}')

    def handle_comment(self, data):
        self.w("{/* " + data.strip().replace("*/", "* /") + " */}")


def convertir(src, nombre, rutas):
    s = open(src, encoding="utf-8").read()
    helmet = re.search(r"<helmet>([\s\S]*?)</helmet>", s)
    estilos = ""
    if helmet:
        css = "\n".join(re.findall(r"<style>([\s\S]*?)</style>", helmet.group(1)))
        css = re.sub(r"body\s*\{[^}]*\}", "", css)
        css = re.sub(r"(^|\})\s*a\s*\{[^}]*\}", r"\1", css)
        css = re.sub(r"(^|\})\s*a:hover\s*\{[^}]*\}", r"\1", css)
        estilos = css.strip()
    cuerpo = s[s.index("</helmet>") + len("</helmet>"): s.index("</x-dc>")]
    c = Conv(rutas)
    c.feed(cuerpo)
    c.close()
    jsx = "\n".join(c.out)
    estilo_tag = ""
    if estilos:
        estilo_tag = "      <style>{" + json.dumps(estilos) + "}</style>\n"
    return (
        "/* eslint-disable */\n// @ts-nocheck\n"
        f"// Generado desde el canvas \"SIX2SIX — Web pública\" ({src.split('/')[-1]}). No editar a mano: regenerar.\n"
        'import { Fragment } from "react";\n\n'
        f"export function {nombre}({{ d }}: {{ d: any }}) {{\n"
        "  return (\n"
        "    <>\n"
        f"{estilo_tag}"
        f"{jsx}\n"
        "    </>\n"
        "  );\n"
        "}\n"
    )


if __name__ == "__main__":
    entrada, nombre, salida, rutas = sys.argv[1:5]
    open(salida, "w", encoding="utf-8").write(convertir(entrada, nombre, json.load(open(rutas))))
    print("ok", salida)
