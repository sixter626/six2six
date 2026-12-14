/**
 * Estilo editable de la ficha de un tour (colores y tipografías), guardado en eventos.estilo (jsonb).
 * Se usa en el panel (editor y vista previa) y en la web, así que no depende del servidor.
 *
 * Un "EstiloTexto" vacío hereda: bloque → títulos/textos de la ficha → marca (Archivo).
 * variante: "400", "700", "400i"… (peso y cursiva, como en el selector de la Home).
 */
export type EstiloTexto = { color?: string; familia?: string; variante?: string; mayusculas?: boolean };

export type EstiloFicha = {
  color_fondo?: string;
  acento?: string;
  texto?: string; // color del texto principal
  suave?: string; // color del texto secundario
  titulos?: EstiloTexto;
  cuerpo?: EstiloTexto;
  bloques?: Partial<Record<BloqueFicha, EstiloTexto>>;
};

export const BLOQUES = [
  ["hero", "Hero (título y subtítulo)"],
  ["destacado", "Texto destacado"],
  ["cifras", "Cifras del tour"],
  ["highlights", "Highlights"],
  ["recorrido", "El recorrido"],
  ["hoteles", "Hoteles"],
  ["videos", "En vídeo"],
] as const;
export type BloqueFicha = (typeof BLOQUES)[number][0];

const limpiar = (v?: string) => (v ?? "").replace(/["\\<>{};]/g, "").trim();
const color = (v?: string) => (v && /^#[0-9a-f]{3,8}$/i.test(v) ? v : "");
const peso = (v?: string) => Number.parseInt(v ?? "", 10) || 400;
const cursiva = (v?: string) => (v ?? "").endsWith("i");

// Luminosidad aproximada (0–255) para decidir textos claros u oscuros por defecto
export function luminosidad(hex: string) {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) || 0);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/** Colores efectivos de la ficha (con los valores por defecto según el fondo). */
export function coloresFicha(e: EstiloFicha | null | undefined, fondoPorDefecto: string) {
  const fondo = color(e?.color_fondo) || fondoPorDefecto;
  const oscuro = luminosidad(fondo) < 140;
  return {
    fondo,
    oscuro,
    acento: color(e?.acento) || "#00904F",
    texto: color(e?.texto) || (oscuro ? "#FFFFFF" : "#0B0B0C"),
    suave: color(e?.suave) || (oscuro ? "#9AA0A6" : "#4A4F54"),
  };
}

/** Direcciones de Google Fonts que hay que cargar (una por familia y variante). */
export function urlsFuentes(e: EstiloFicha | null | undefined): string[] {
  const todos = [e?.titulos, e?.cuerpo, ...Object.values(e?.bloques ?? {})].filter((t): t is EstiloTexto => !!t && !!limpiar(t.familia));
  const urls = todos.map((t) => {
    const fam = encodeURIComponent(limpiar(t.familia)).replace(/%20/g, "+");
    return `https://fonts.googleapis.com/css2?family=${fam}:ital,wght@${cursiva(t.variante) ? 1 : 0},${peso(t.variante)}&display=swap`;
  });
  return [...new Set(urls)];
}

function reglasTexto(t: EstiloTexto | undefined, conMayusculas: boolean) {
  if (!t) return "";
  let css = "";
  if (limpiar(t.familia)) css += `font-family:"${limpiar(t.familia)}",system-ui,sans-serif!important;font-stretch:normal!important;`;
  if (t.variante) css += `font-weight:${peso(t.variante)}!important;font-style:${cursiva(t.variante) ? "italic" : "normal"}!important;`;
  if (conMayusculas && t.mayusculas !== undefined) css += `text-transform:${t.mayusculas ? "uppercase" : "none"}!important;`;
  return css;
}

/**
 * CSS de la ficha, limitado a `ambito` (p. ej. "#ficha").
 * Clases que usa la ficha: .titulo (títulos), .t-suave (texto secundario), [data-bloque="…"] (cada bloque),
 * [data-acento] (textos en color de acento, que el color de bloque no pisa).
 */
export function cssFicha(e: EstiloFicha | null | undefined, ambito: string, fondoPorDefecto: string) {
  const c = coloresFicha(e, fondoPorDefecto);
  let css = `${ambito}{background:${c.fondo};color:${c.texto}}${ambito} .t-suave{color:${c.suave}}`;
  const cuerpo = reglasTexto(e?.cuerpo, false);
  // Solo el contenido de la ficha: la cabecera y el pie mantienen la tipografía de la marca
  if (cuerpo) css += `${ambito} main,${ambito} main p,${ambito} [data-bloque] p{${cuerpo}}`;
  const tit = reglasTexto(e?.titulos, true) + (color(e?.titulos?.color) ? `color:${e!.titulos!.color}!important;` : "");
  if (tit) css += `${ambito} .titulo{${tit}}`;
  for (const [id] of BLOQUES) {
    const b = e?.bloques?.[id];
    if (!b) continue;
    const sel = `${ambito} [data-bloque="${id}"]`;
    const fuente = reglasTexto(b, true);
    if (fuente) css += `${sel} .titulo,${sel} .t-bloque{${fuente}}`;
    const col = color(b.color);
    if (col) css += `${sel},${sel} :is(h1,h2,h3,p,span,li,dt,dd,a):not([data-acento]){color:${col}!important}${sel} .t-suave{opacity:.75}`;
  }
  return css;
}
