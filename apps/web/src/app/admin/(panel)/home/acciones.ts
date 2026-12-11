"use server";

import { revalidatePath, updateTag } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { urlFuente, type AjustesHome } from "@/lib/home";

export type EstadoHome = { error?: string; ok?: boolean; avisos?: string[] };

const t = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim() : "";
};

const precio = (n: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

/** Lee foto, título y precio de un producto de Shopify a partir de su enlace público. */
async function leerShopify(url: string): Promise<AjustesHome["productos"][number]> {
  try {
    const u = new URL(url);
    const m = u.pathname.match(/\/products\/[^/]+/);
    if (!m) return { url, error: "No parece un enlace de producto (debe contener /products/)." };
    const base = `${u.origin}${m[0]}`;
    const r = await fetch(`${base}.js`, { cache: "no-store" });
    if (r.ok) {
      const j = (await r.json()) as { title: string; price: number; featured_image?: string };
      const foto = j.featured_image ? (j.featured_image.startsWith("//") ? `https:${j.featured_image}` : j.featured_image) : null;
      return { url: base, titulo: j.title, precio: precio(j.price / 100), foto };
    }
    const r2 = await fetch(`${base}.json`, { cache: "no-store" });
    if (!r2.ok) return { url, error: `La tienda no respondió (${r.status}).` };
    const { product } = (await r2.json()) as { product: { title: string; variants: { price: string }[]; image?: { src: string } } };
    return { url: base, titulo: product.title, precio: precio(Number(product.variants[0]?.price ?? 0)), foto: product.image?.src ?? null };
  } catch {
    return { url, error: "Enlace no válido." };
  }
}

function idYouTube(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return m?.[1] ?? null;
}

/** Título y miniatura de un vídeo de YouTube, sin claves. */
async function leerYouTube(url: string): Promise<AjustesHome["tv"] & { error?: string }> {
  const id = idYouTube(url);
  if (!id) return { url, error: "No reconozco el enlace de YouTube." };
  let titulo = "";
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { cache: "no-store" });
    if (r.ok) titulo = ((await r.json()) as { title: string }).title;
  } catch {}
  const grande = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  let foto = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  try {
    if ((await fetch(grande, { method: "HEAD", cache: "no-store" })).ok) foto = grande;
  } catch {}
  return { url: `https://www.youtube.com/watch?v=${id}`, titulo, foto };
}

export async function guardarHome(_prev: EstadoHome, f: FormData): Promise<EstadoHome> {
  await exigirEquipo();
  const avisos: string[] = [];
  const origen = t(f, "origen");
  const opacidad = Number(t(f, "capa_opacidad"));

  const hero: AjustesHome["hero"] = {
    origen: origen === "evento" || origen === "propio" ? origen : "auto",
    evento_id: t(f, "evento_id") || null,
    etiqueta: t(f, "etiqueta"),
    meta: t(f, "meta"),
    titulo: t(f, "titulo"),
    texto: t(f, "texto"),
    media: t(f, "media") === "video" ? "video" : "imagen",
    imagen: t(f, "imagen") || null,
    video: t(f, "video") || null,
    posicion: (["top", "center", "bottom"].includes(t(f, "posicion")) ? t(f, "posicion") : "center") as "top" | "center" | "bottom",
    capa_color: /^#[0-9a-f]{6}$/i.test(t(f, "capa_color")) ? t(f, "capa_color") : "#000000",
    capa_opacidad: Number.isFinite(opacidad) ? Math.min(0.9, Math.max(0, opacidad / 100)) : 0,
    cta: t(f, "cta"),
    href: t(f, "href"),
  };
  const familia = t(f, "fuente_familia");
  if (familia) {
    const fuente = { familia, variante: t(f, "fuente_variante") || "700", mayusculas: f.get("fuente_mayusculas") === "on" };
    const r = await fetch(urlFuente(fuente), { cache: "no-store" }).catch(() => null);
    if (r?.ok) hero.fuente = fuente;
    else avisos.push(`Fuente: “${familia}” no existe en Google Fonts o no tiene esa variante. Se mantiene Archivo.`);
  }
  if (hero.origen === "evento" && !hero.evento_id) return { error: "Elige qué evento sale en el hero." };
  if (hero.origen === "propio" && !hero.titulo) return { error: "Con contenido propio, el hero necesita al menos un título." };

  const recientes = [1, 2, 3, 4, 5].map((i) => t(f, `reciente_${i}`)).filter(Boolean);

  const urlTv = t(f, "tv_url");
  let tv: AjustesHome["tv"] = {};
  if (urlTv) {
    const r = await leerYouTube(urlTv);
    if (r.error) avisos.push(`6TO6TV: ${r.error}`);
    tv = { url: r.url, titulo: t(f, "tv_titulo") || r.titulo, foto: r.foto ?? null };
  }

  const urls = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => t(f, `producto_${i}`)).filter(Boolean);
  const productos = await Promise.all(urls.map(leerShopify));
  productos.forEach((p, i) => p.error && avisos.push(`Producto ${i + 1}: ${p.error}`));

  const instagram = t(f, "instagram");
  if (instagram && !/^https:\/\/feeds\.behold\.so\//.test(instagram)) avisos.push("Instagram: el enlace debe empezar por https://feeds.behold.so/");
  const osc = Number(t(f, "sixter_oscurecer"));
  const sixter: AjustesHome["sixter"] = {
    foto: t(f, "sixter_foto") || null,
    posicion: (["top", "center", "bottom"].includes(t(f, "sixter_posicion")) ? t(f, "sixter_posicion") : "center") as "top" | "center" | "bottom",
    oscurecer: Number.isFinite(osc) ? Math.min(90, Math.max(0, osc)) : 60,
  };
  const historia: AjustesHome["historia"] = {
    foto: t(f, "historia_foto") || null,
    posicion: (["top", "center", "bottom"].includes(t(f, "historia_posicion")) ? t(f, "historia_posicion") : "center") as "top" | "center" | "bottom",
  };
  const bloques: AjustesHome = { hero, recientes, tv, tienda: t(f, "tienda"), instagram, historia, sixter, productos };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("paginas").upsert({ slug: "home", titulo: "Home", bloques, actualizada: new Date().toISOString() });
  if (error) return { error: `No se pudo guardar: ${error.message}` };
  updateTag("home");
  updateTag("instagram");
  updateTag("youtube");
  revalidatePath("/admin/home");
  return { ok: true, avisos };
}
