import "server-only";
import { cabeceras, urlImagenWix } from "@/lib/wix";

/** Una galería de la colección "Galerias" del CMS de Wix (162 eventos pasados). */
export type GaleriaWix = {
  wix_id: string;
  titulo: string;
  anio: string;
  fecha: string; // AAAA-MM-DD (campo date de Wix o, si falta, fecha de creación)
  fecha_origen: "wix" | "creacion";
  destacada: string | null;
  fotos: { url: string; nombre: string; ancho?: number; alto?: number }[];
  cronica_url: string | null;
  enlace_wix: string | null;
};

type ItemWix = {
  id?: string;
  _id?: string;
  data: Record<string, unknown> & {
    titulo?: string;
    title?: string;
    ao?: string;
    date?: string;
    _createdDate?: { $date?: string } | string;
    destacado?: string;
    crnica?: string;
    galeria?: { src?: string; fileName?: string; settings?: string; type?: string }[];
    "link-galerias-2-title"?: string;
  };
};

function fechaCreacion(v: ItemWix["data"]["_createdDate"]) {
  const s = typeof v === "string" ? v : v?.$date;
  return s ? s.slice(0, 10) : "";
}

export async function galeriasWix(): Promise<GaleriaWix[]> {
  const todas: ItemWix[] = [];
  for (let offset = 0; offset < 2000; offset += 100) {
    const r = await fetch("https://www.wixapis.com/wix-data/v2/items/query", {
      method: "POST",
      headers: { ...cabeceras(), "Content-Type": "application/json" },
      body: JSON.stringify({ dataCollectionId: "Galerias", query: { paging: { limit: 100, offset } } }),
      cache: "no-store",
    });
    if (!r.ok) throw new Error(`Wix respondió ${r.status} al leer las galerías.`);
    const j = (await r.json()) as { dataItems?: ItemWix[] };
    const lote = j.dataItems ?? [];
    todas.push(...lote);
    if (lote.length < 100) break;
  }
  return todas.map(convertir);
}

function convertir({ id, _id, data: d }: ItemWix): GaleriaWix {
    const fechaWix = typeof d.date === "string" ? d.date.slice(0, 10) : "";
    return {
      wix_id: String(d._id ?? _id ?? id ?? ""),
      titulo: (d.titulo ?? d.title ?? "").trim(),
      anio: (d.ao ?? "").toString().trim(),
      fecha: fechaWix || fechaCreacion(d._createdDate),
      fecha_origen: fechaWix ? "wix" : "creacion",
      destacada: d.destacado ? urlImagenWix({ id: d.destacado }) : null,
      fotos: (d.galeria ?? [])
        .filter((f) => f.type !== "video" && f.src)
        .map((f) => {
          let ancho: number | undefined, alto: number | undefined;
          try {
            const s = JSON.parse(f.settings ?? "{}");
            ancho = s.width;
            alto = s.height;
          } catch {}
          return { url: urlImagenWix({ id: f.src })!, nombre: f.fileName ?? "", ancho, alto };
        }),
      cronica_url: typeof d.crnica === "string" && d.crnica.trim() ? d.crnica.trim() : null,
      enlace_wix: d["link-galerias-2-title"] ? `https://www.6to6motor.com${d["link-galerias-2-title"]}` : null,
    };
}

/** Una sola galería por su id de Wix (para importar fila a fila). */
export async function galeriaWix(id: string): Promise<GaleriaWix | null> {
  const r = await fetch(`https://www.wixapis.com/wix-data/v2/items/${encodeURIComponent(id)}?dataCollectionId=Galerias`, {
    headers: cabeceras(),
    cache: "no-store",
  });
  if (!r.ok) return null;
  const j = (await r.json()) as { dataItem?: ItemWix };
  return j.dataItem ? convertir(j.dataItem) : null;
}

// ---- Emparejar cada galería con su crónica de News ----

const VACIAS = new Set(["de", "la", "el", "los", "las", "y", "en", "a", "con", "por", "del", "al", "un", "una", "the", "to", "of", "and", "six2six", "6to6", "sixters", "sixter"]);
function palabras(s: string) {
  return new Set(
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter((w) => w.length > 1 && !VACIAS.has(w) && !/^20\d\d$/.test(w)),
  );
}

export type PostBreve = { id: string; slug: string; titulo: string; extracto: string | null; publicado_en: string | null };

/** Devuelve la crónica más probable y una confianza 0-100. */
export function emparejarCronica(g: GaleriaWix, posts: PostBreve[]): { post: PostBreve | null; confianza: number; motivo: string } {
  if (g.cronica_url) {
    const slug = decodeURIComponent(g.cronica_url.split("/post/")[1] ?? "").replace(/[/?#].*$/, "");
    const p = posts.find((x) => x.slug === slug);
    if (p) return { post: p, confianza: 100, motivo: "Enlace de crónica en Wix" };
  }
  const pg = palabras(g.titulo);
  if (!pg.size) return { post: null, confianza: 0, motivo: "" };
  const fechaEv = g.fecha ? new Date(g.fecha).getTime() : NaN;
  let mejor: PostBreve | null = null;
  let puntos = 0;
  for (const p of posts) {
    const texto = `${p.titulo} ${p.extracto ?? ""}`;
    const pt = palabras(texto);
    const cobertura = [...pg].filter((w) => pt.has(w)).length / pg.size; // parte del nombre del evento que aparece
    if (cobertura < 0.6) continue;
    let s = cobertura;
    if (!Number.isNaN(fechaEv) && p.publicado_en) {
      const dias = (new Date(p.publicado_en).getTime() - fechaEv) / 86_400_000;
      if (dias < -10 || dias > 120) continue; // la crónica se publica poco después del evento
      s += dias <= 45 ? 0.4 : 0.15;
    } else continue;
    if (g.anio && texto.includes(g.anio)) s += 0.1;
    if (s > puntos) {
      puntos = s;
      mejor = p;
    }
  }
  const confianza = Math.round(Math.min(1, puntos / 1.4) * 100);
  return mejor ? { post: mejor, confianza, motivo: "Parecido de título y fecha" } : { post: null, confianza: 0, motivo: "" };
}

export function tipoProbable(titulo: string): "ruta" | "trackday" | "tour" | "gala" | "otro" {
  const t = titulo.toLowerCase();
  if (/tour|collection|emirates|morocco|marruecos/.test(t)) return "tour";
  if (/track|circuit|circuito|days/.test(t)) return "trackday";
  if (/gala|aniversario|cena|awards|premios/.test(t)) return "gala";
  if (/ruta|xmas|new year|calçot|calcot|meeting/.test(t)) return "ruta";
  return "otro";
}
