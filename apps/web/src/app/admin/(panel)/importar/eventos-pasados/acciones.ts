"use server";

import ExcelJS from "exceljs";
import { updateTag } from "next/cache";
import { exigirEquipo } from "@/lib/equipo";
import { crearClienteServidor } from "@/lib/supabase/server";
import { galeriaWix } from "@/lib/wix-galerias";
import { COLUMNAS, type FilaHoja } from "@/lib/hoja-eventos";

const TIPOS = ["ruta", "tour", "trackday", "gala", "otro"];

function slugDe(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function textoCelda(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    if ("text" in v && typeof v.text === "string") return v.text; // hipervínculo
    if ("richText" in v) return v.richText.map((t) => t.text).join("");
    if ("result" in v) return textoCelda(v.result as ExcelJS.CellValue);
  }
  return String(v).trim();
}

function fechaValida(s: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s).getTime());
}

export type FilaRevisada = FilaHoja & { fila: number; avisos: string[] };

/** Lee la hoja subida y devuelve las filas con los avisos de cada una (no guarda nada). */
export async function leerHoja(f: FormData): Promise<{ filas?: FilaRevisada[]; error?: string }> {
  await exigirEquipo();
  const archivo = f.get("hoja");
  if (!(archivo instanceof File) || !archivo.size) return { error: "Elige el archivo de Excel." };
  const libro = new ExcelJS.Workbook();
  try {
    await libro.xlsx.load(await archivo.arrayBuffer());
  } catch {
    return { error: "No puedo abrir el archivo. Tiene que ser un Excel (.xlsx)." };
  }
  const hoja = libro.worksheets[0];
  if (!hoja) return { error: "La hoja está vacía." };
  // Localiza cada columna por su título, por si se han movido
  const pos: Record<string, number> = {};
  hoja.getRow(1).eachCell((celda, col) => {
    const t = textoCelda(celda.value);
    const c = COLUMNAS.find((x) => x.titulo === t);
    if (c) pos[c.clave] = col;
  });
  if (!pos.wix_id || !pos.titulo || !pos.fecha_inicio) return { error: "Faltan columnas: usa la hoja descargada de aquí sin cambiar los títulos de la primera fila." };

  const supabase = await crearClienteServidor();
  const { data: posts } = await supabase.from("posts").select("slug");
  const slugs = new Set((posts ?? []).map((p) => p.slug));

  const filas: FilaRevisada[] = [];
  hoja.eachRow((row, n) => {
    if (n === 1) return;
    const v = (k: string) => (pos[k] ? textoCelda(row.getCell(pos[k]).value) : "");
    const fila: FilaRevisada = {
      fila: n,
      wix_id: v("wix_id"),
      titulo: v("titulo"),
      tipo: v("tipo").toLowerCase(),
      fecha_inicio: v("fecha_inicio").slice(0, 10),
      fecha_fin: v("fecha_fin").slice(0, 10),
      lugar: v("lugar"),
      resumen: v("resumen"),
      cronica: v("cronica"),
      video: v("video"),
      destacada: v("destacada"),
      publicar: !/^(no|n|0|false)$/i.test(v("publicar")),
      avisos: [],
    };
    if (!fila.wix_id && !fila.titulo) return;
    if (!fila.titulo) fila.avisos.push("Falta el título");
    if (!fechaValida(fila.fecha_inicio)) fila.avisos.push("Fecha de inicio no válida");
    if (fila.fecha_fin && !fechaValida(fila.fecha_fin)) fila.avisos.push("Fecha de fin no válida");
    if (!TIPOS.includes(fila.tipo)) fila.avisos.push(`Tipo “${fila.tipo}” no válido: se usará “otro”`);
    if (fila.cronica) {
      const slug = decodeURIComponent(fila.cronica.replace(/^.*\/(news|post)\//, "").replace(/[/?#].*$/, ""));
      if (!slugs.has(slug)) fila.avisos.push("No encuentro esa crónica en News");
    }
    if (fila.video && !/youtu\.?be|vimeo/.test(fila.video)) fila.avisos.push("El vídeo no parece de YouTube o Vimeo");
    filas.push(fila);
  });
  return { filas };
}

/** Copia una imagen (de Wix u otra web) a nuestro almacén y devuelve su dirección pública. */
async function copiarImagen(url: string, ruta: string): Promise<string | null> {
  const supabase = await crearClienteServidor();
  // Wix sirve una versión reducida añadiendo /v1/fit/...
  const fuente = url.includes("static.wixstatic.com/media/")
    ? `${url}/v1/fit/w_2400,h_2400,q_85/${url.split("/").pop()}`
    : url;
  const r = await fetch(fuente);
  if (!r.ok) return null;
  const tipo = r.headers.get("content-type") ?? "image/jpeg";
  const ext = tipo.includes("png") ? "png" : tipo.includes("webp") ? "webp" : "jpg";
  const { error } = await supabase.storage.from("media").upload(`${ruta}.${ext}`, await r.arrayBuffer(), { contentType: tipo, upsert: true });
  if (error) return null;
  return supabase.storage.from("media").getPublicUrl(`${ruta}.${ext}`).data.publicUrl;
}

/** Crea o actualiza un evento pasado con su galería, foto destacada, crónica y vídeo. */
export async function importarFila(fila: FilaHoja): Promise<{ ok: boolean; mensaje: string }> {
  await exigirEquipo();
  const supabase = await crearClienteServidor();
  if (!fila.titulo || !fechaValida(fila.fecha_inicio)) return { ok: false, mensaje: "Falta título o fecha" };
  const anio = fila.fecha_inicio.slice(0, 4);
  const slug = slugDe(fila.titulo.includes(anio) ? fila.titulo : `${fila.titulo}-${anio}`);

  const g = fila.wix_id ? await galeriaWix(fila.wix_id) : null;

  // Crónica
  let cronicaId: string | null = null;
  if (fila.cronica) {
    const s = decodeURIComponent(fila.cronica.replace(/^.*\/(news|post)\//, "").replace(/[/?#].*$/, ""));
    const { data } = await supabase.from("posts").select("id").eq("slug", s).maybeSingle();
    cronicaId = data?.id ?? null;
  }

  // Foto destacada (se copia a nuestro almacén)
  const fuenteDestacada = fila.destacada || g?.destacada || g?.fotos[0]?.url || null;
  const destacada = fuenteDestacada ? await copiarImagen(fuenteDestacada, `eventos/pasados/${slug}`) : null;

  const evento = {
    titulo: fila.titulo,
    slug,
    tipo: TIPOS.includes(fila.tipo) ? fila.tipo : "otro",
    fecha_inicio: `${fila.fecha_inicio}T10:00:00+01:00`,
    fecha_fin: fila.fecha_fin && fechaValida(fila.fecha_fin) ? `${fila.fecha_fin}T20:00:00+01:00` : null,
    lugar_salida: fila.lugar || null,
    resumen: fila.resumen || null,
    hero_tipo: "imagen",
    hero_url: destacada ?? fuenteDestacada,
    video_url: fila.video || null,
    cronica_post_id: cronicaId,
    publicado: fila.publicar,
    visible_en_web: true,
    lista_espera: false,
    wix_galeria_id: fila.wix_id || null,
  };
  const { data: ev, error } = fila.wix_id
    ? await supabase.from("eventos").upsert(evento, { onConflict: "wix_galeria_id" }).select("id").single()
    : await supabase.from("eventos").upsert(evento, { onConflict: "slug" }).select("id").single();
  if (error || !ev) {
    if (error?.code === "23505") return { ok: false, mensaje: `Ya existe otro evento con la dirección ${slug}` };
    return { ok: false, mensaje: error?.message ?? "No se pudo guardar" };
  }
  if (cronicaId) await supabase.from("posts").update({ evento_id: ev.id }).eq("id", cronicaId);

  // Galería: de momento las fotos se enlazan desde Wix; luego se copian a nuestro almacén
  let nFotos = 0;
  if (g && g.fotos.length) {
    const { data: gal, error: eg } = await supabase
      .from("galerias")
      .upsert(
        { wix_id: g.wix_id, evento_id: ev.id, titulo: fila.titulo, slug, fecha: fila.fecha_inicio, portada_url: destacada ?? fuenteDestacada, publicada: true },
        { onConflict: "wix_id" },
      )
      .select("id")
      .single();
    if (eg || !gal) return { ok: false, mensaje: `Evento guardado, pero la galería falló: ${eg?.message}` };
    const fotos = g.fotos.map((f, i) => ({
      galeria_id: gal.id,
      storage_path: f.url,
      origen_url: f.url,
      ancho: f.ancho ?? null,
      alto: f.alto ?? null,
      orden: i,
    }));
    for (let i = 0; i < fotos.length; i += 200) {
      const { error: ef } = await supabase.from("fotos").upsert(fotos.slice(i, i + 200), { onConflict: "galeria_id,origen_url" });
      if (ef) return { ok: false, mensaje: `Evento guardado, pero las fotos fallaron: ${ef.message}` };
    }
    await supabase.from("eventos").update({ galeria_id: gal.id }).eq("id", ev.id);
    nFotos = fotos.length;
  }
  return { ok: true, mensaje: `${nFotos} fotos${cronicaId ? " · crónica enlazada" : ""}` };
}

export async function terminarImportacion() {
  await exigirEquipo();
  updateTag("eventos");
  updateTag("posts");
}
