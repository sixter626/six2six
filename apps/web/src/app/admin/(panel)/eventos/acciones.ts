"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { localAISO } from "@/lib/fechas";

export type EstadoFormulario = { error?: string; ok?: boolean };

function texto(f: FormData, k: string) {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
}
function entero(f: FormData, k: string) {
  const v = texto(f, k);
  const n = v === null ? null : Number.parseInt(v, 10);
  return n === null || Number.isNaN(n) ? null : n;
}
function slugDe(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function guardarEvento(_prev: EstadoFormulario, f: FormData): Promise<EstadoFormulario> {
  await exigirEquipo();
  const id = texto(f, "id");
  const titulo = texto(f, "titulo");
  const tipo = texto(f, "tipo");
  const fecha_inicio = localAISO(f.get("fecha_inicio"));
  if (!titulo || !tipo || !fecha_inicio) return { error: "Faltan el nombre, el tipo o la fecha de inicio." };

  const datos = {
    titulo,
    tipo,
    slug: texto(f, "slug")
      ? slugDe(texto(f, "slug")!)
      : slugDe(titulo.includes(fecha_inicio.slice(0, 4)) ? titulo : `${titulo}-${fecha_inicio.slice(0, 4)}`),
    serie: texto(f, "serie") ? slugDe(texto(f, "serie")!) : null,
    subtitulo: texto(f, "subtitulo"),
    resumen: texto(f, "resumen"),
    texto_destacado: texto(f, "texto_destacado"),
    fecha_inicio,
    fecha_fin: localAISO(f.get("fecha_fin")),
    lugar_salida: texto(f, "lugar_salida"),
    distancia_km: entero(f, "distancia_km"),
    recorrido_titulo: texto(f, "recorrido_titulo"),
    recorrido_texto: texto(f, "recorrido_texto"),
    recorrido_foto_url: texto(f, "recorrido_foto_url"),
    poster_url: texto(f, "poster_url"),
    hero_tipo: texto(f, "hero_tipo") ?? "imagen",
    hero_url: texto(f, "hero_url"),
    plazas_totales: entero(f, "plazas_totales"),
    lista_espera: f.get("lista_espera") === "on",
    inscripcion_abre: localAISO(f.get("inscripcion_abre")),
    inscripcion_cierra: localAISO(f.get("inscripcion_cierra")),
    whatsapp_grupo_url: texto(f, "whatsapp_grupo_url"),
    roadbook_url: texto(f, "roadbook_url"),
    salida_nombre: texto(f, "salida_nombre"),
    salida_media_url: texto(f, "salida_media_url"),
    comida_nombre: texto(f, "comida_nombre"),
    comida_media_url: texto(f, "comida_media_url"),
    salida_texto: texto(f, "salida_texto"),
    comida_texto: texto(f, "comida_texto"),
    hoteles_titulo: texto(f, "hoteles_titulo"),
    hoteles_texto: texto(f, "hoteles_texto"),
    hoteles_media_url: texto(f, "hoteles_media_url"),
    video_url: texto(f, "video_url"),
    drive_url: texto(f, "drive_url"),
    cronica_post_id: texto(f, "cronica_post_id"),
    publicado: f.get("publicado") === "on",
    visible_en_web: f.get("visible_en_web") === "on",
    // Estilo de la ficha (solo tours): colores, tipografías y ajuste por bloque, tal cual llega del editor
    estilo: tipo === "tour" ? leerEstilo(f) : {},
    updated_at: new Date().toISOString(),
  };

  const supabase = await crearClienteServidor();
  const q = id
    ? supabase.from("eventos").update(datos).eq("id", id).select("id").single()
    : supabase.from("eventos").insert(datos).select("id").single();
  const { data, error } = await q;
  if (error) {
    if (error.code === "23505") return { error: "Ya existe un evento con esa dirección web (slug). Cámbiala." };
    return { error: `No se pudo guardar: ${error.message}` };
  }
  // Highlights: se sustituyen enteros por la lista del formulario, en su orden
  const crudo = f.get("highlights");
  if (typeof crudo === "string") {
    let lista: { etiqueta?: string; titulo?: string; foto_url?: string }[] = [];
    try {
      lista = JSON.parse(crudo);
    } catch {}
    const filas = lista
      .filter((h) => (h.titulo ?? "").trim() || h.foto_url)
      .map((h, orden) => ({
        evento_id: data.id,
        etiqueta: (h.etiqueta ?? "").trim() || null,
        titulo: (h.titulo ?? "").trim(),
        foto_url: h.foto_url || null,
        orden,
      }));
    const { error: errBorrar } = await supabase.from("evento_highlights").delete().eq("evento_id", data.id);
    if (errBorrar) return { error: `Evento guardado, pero no los highlights: ${errBorrar.message}` };
    if (filas.length) {
      const { error: errH } = await supabase.from("evento_highlights").insert(filas);
      if (errH) return { error: `Evento guardado, pero no los highlights: ${errH.message}` };
    }
  }

  // Listas del tour (cifras, etapas, hoteles, vídeos): igual que los highlights, se sustituyen enteras
  const num = (v?: string) => (v && !isNaN(Number(v)) ? Math.round(Number(v)) : null);
  const LISTAS: { campo: string; tabla: string; nombre: string; fila: (x: Record<string, string>, orden: number) => Record<string, unknown> | null }[] = [
    { campo: "cifras", tabla: "evento_cifras", nombre: "las cifras", fila: (x, orden) => (x.valor?.trim() ? { valor: x.valor.trim(), etiqueta: (x.etiqueta ?? "").trim(), orden } : null) },
    {
      campo: "etapas",
      tabla: "evento_etapas",
      nombre: "las etapas",
      fila: (x, orden) => (x.destino?.trim() ? { dia: num(x.dia) ?? orden + 1, origen: (x.origen ?? "").trim(), destino: x.destino.trim(), km: num(x.km), orden } : null),
    },
    {
      campo: "hoteles",
      tabla: "evento_hoteles",
      nombre: "los hoteles",
      fila: (x, orden) =>
        x.nombre?.trim()
          ? { nombre: x.nombre.trim(), ciudad: x.ciudad?.trim() || null, texto: x.texto?.trim() || null, foto_url: x.foto_url || null, web_url: x.web_url?.trim() || null, orden }
          : null,
    },
    {
      campo: "videos",
      tabla: "evento_videos",
      nombre: "los vídeos",
      fila: (x, orden) =>
        x.url?.trim() ? { url: x.url.trim(), titulo: x.titulo?.trim() || null, plataforma: /instagram\.com/i.test(x.url) ? "instagram" : "youtube", orden } : null,
    },
  ];
  for (const l of LISTAS) {
    const crudoL = f.get(l.campo);
    if (typeof crudoL !== "string") continue;
    let listaL: Record<string, string>[] = [];
    try {
      listaL = JSON.parse(crudoL);
    } catch {}
    const filasL = listaL.map((x, i) => l.fila(x, i)).filter(Boolean).map((x) => ({ ...x, evento_id: data.id }));
    const { error: eB } = await supabase.from(l.tabla).delete().eq("evento_id", data.id);
    if (eB) return { error: `Evento guardado, pero no ${l.nombre}: ${eB.message}` };
    if (filasL.length) {
      const { error: eI } = await supabase.from(l.tabla).insert(filasL);
      if (eI) return { error: `Evento guardado, pero no ${l.nombre}: ${eI.message}` };
    }
  }

  revalidatePath("/admin/eventos");
  updateTag("eventos");
  if (!id) redirect(`/admin/eventos/${data.id}?creado=1`);
  return { ok: true };
}

export async function borrarEvento(f: FormData) {
  await exigirEquipo();
  const id = texto(f, "id");
  if (!id) return;
  const supabase = await crearClienteServidor();
  await supabase.from("eventos").delete().eq("id", id);
  revalidatePath("/admin/eventos");
  updateTag("eventos");
  redirect("/admin/eventos");
}

// Estilo de la ficha del tour enviado por el editor (JSON). Solo se aceptan colores #hex y textos cortos.
function leerEstilo(f: FormData) {
  let e: Record<string, unknown> = {};
  try {
    e = JSON.parse(String(f.get("estilo_json") ?? "{}"));
  } catch {}
  const color = (v: unknown) => (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v) ? v : undefined);
  const corto = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 60) : undefined);
  const tipo = (t: unknown) => {
    if (!t || typeof t !== "object") return undefined;
    const x = t as Record<string, unknown>;
    const r = { color: color(x.color), familia: corto(x.familia), variante: corto(x.variante), mayusculas: typeof x.mayusculas === "boolean" ? x.mayusculas : undefined };
    return Object.values(r).some((v) => v !== undefined) ? r : undefined;
  };
  const bloques: Record<string, unknown> = {};
  for (const [k, v] of Object.entries((e.bloques as Record<string, unknown>) ?? {})) {
    const t = tipo(v);
    if (t && /^[a-z]+$/.test(k)) bloques[k] = t;
  }
  return {
    color_fondo: color(e.color_fondo) ?? "#0B0B0C",
    acento: color(e.acento) ?? "#00904F",
    texto: color(e.texto),
    suave: color(e.suave),
    titulos: tipo(e.titulos),
    cuerpo: tipo(e.cuerpo),
    bloques,
  };
}
