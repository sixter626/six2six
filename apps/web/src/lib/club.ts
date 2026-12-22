import "server-only";
import { urlsGaraje } from "@/lib/app";
import type { crearClienteServidor } from "@/lib/supabase/server";

type Cliente = Awaited<ReturnType<typeof crearClienteServidor>>;

export type Rango = "rookie" | "master" | "legend";

export type Sixter = {
  id: string;
  nombre: string;
  apellidos: string | null;
  apodo: string | null;
  avatar_url: string | null;
  poblacion: string | null;
  miembro_desde: string | null;
  numero_miembro: number | null;
  europe_tours: number;
  rango: Rango | null;
  coche: string | null;
  desde: string;
};

/** Sixters activos, sin datos de contacto (función directorio_sixters en Supabase). Los más recientes primero. */
export async function directorio(supabase: Cliente) {
  const { data } = await supabase.rpc("directorio_sixters");
  return ((data ?? []) as Sixter[]).sort((a, b) => new Date(b.desde).getTime() - new Date(a.desde).getTime());
}

export type CocheClub = {
  id: string;
  marca: string;
  modelo: string;
  anio: number | null;
  color: string | null;
  en_venta: boolean;
  principal: boolean;
  created_at: string;
  dueno: { id: string; nombre: string; apellidos: string | null; apodo: string | null };
  foto: string | null;
};

/** Coches de los Sixters activos con su foto de portada (enlace firmado). */
export async function cochesClub(supabase: Cliente, opciones: { limite?: number; perfil?: string; enVenta?: boolean } = {}) {
  let q = supabase
    .from("coches")
    .select("id, marca, modelo, anio, color, en_venta, principal, created_at, perfiles(id, nombre, apellidos, apodo, estado, nivel), coche_fotos(storage_path, orden)")
    .order("created_at", { ascending: false })
    .limit(opciones.limite ?? 60);
  if (opciones.perfil) q = q.eq("perfil_id", opciones.perfil);
  if (opciones.enVenta) q = q.eq("en_venta", true);
  const { data } = await q;
  type Fila = Omit<CocheClub, "dueno" | "foto"> & {
    perfiles: { id: string; nombre: string; apellidos: string | null; apodo: string | null; estado: string; nivel: string } | null;
    coche_fotos: { storage_path: string; orden: number }[];
  };
  const filas = ((data ?? []) as unknown as Fila[]).filter((c) => c.perfiles && c.perfiles.estado === "activo");
  const portada = (c: Fila) => [...c.coche_fotos].sort((a, b) => a.orden - b.orden)[0]?.storage_path;
  const urls = await urlsGaraje(supabase, filas.map(portada).filter(Boolean) as string[]);
  return filas.map(({ perfiles, coche_fotos, ...c }) => ({
    ...c,
    dueno: perfiles!,
    foto: urls[portada({ ...c, perfiles, coche_fotos }) ?? ""] ?? null,
  })) as CocheClub[];
}

export const nombreCorto = (p: { nombre: string; apellidos: string | null }) =>
  [p.nombre, p.apellidos?.trim().charAt(0) ? `${p.apellidos.trim().charAt(0)}.` : ""].filter(Boolean).join(" ");

export const iniciales = (p: { nombre: string; apellidos: string | null }) =>
  ((p.nombre?.[0] ?? "") + (p.apellidos?.[0] ?? "")).toUpperCase();

export type Ruta = {
  id: string;
  slug: string;
  nombre: string;
  zona: string | null;
  region: string | null;
  foto_url: string | null;
  descripcion: string | null;
  km: number | null;
  duracion: string | null;
  desnivel: number | null;
  dificultad: number | null;
  trafico: number | null;
  tipo: "montana" | "costa" | "puertos" | "mixta" | null;
  gpx_url: string | null;
  maps_url: string | null;
  anios: string | null;
};

export const TIPOS_RUTA: Record<string, string> = { montana: "Montaña", costa: "Costa", puertos: "Puertos de montaña", mixta: "Mixta" };
export const DIFICULTAD = ["", "Fácil", "Fácil", "Media", "Exigente", "Muy exigente"];
export const TRAFICO = ["", "Bajo", "Bajo", "Medio", "Alto", "Alto"];

export const PERFILES_REDES = [
  { red: "instagram", texto: "Instagram", url: "https://www.instagram.com/6to6motor/" },
  { red: "youtube", texto: "YouTube", url: "https://www.youtube.com/@6TO6TV" },
  { red: "tiktok", texto: "TikTok", url: "https://www.tiktok.com/@6to6motor" },
];

export type Publicacion = { id: string; red: string; url: string; imagen_url: string | null; titulo: string | null };

/** Publicaciones en redes: las que carga el equipo y, para YouTube, los últimos vídeos del canal. */
export async function publicacionesRedes(supabase: Cliente, cuantas = 60): Promise<Publicacion[]> {
  const { videosCanal } = await import("@/lib/youtube");
  const [{ data }, videos] = await Promise.all([
    supabase.from("publicaciones_redes").select("id, red, url, imagen_url, titulo").order("publicada_en", { ascending: false }).limit(cuantas),
    videosCanal(6),
  ]);
  const propias = (data ?? []) as Publicacion[];
  const yt = videos
    .map((v) => ({ id: `yt-${v.id}`, red: "youtube", url: `https://www.youtube.com/watch?v=${v.id}`, imagen_url: v.foto, titulo: v.titulo }))
    .filter((v) => !propias.some((p) => p.url.includes(v.id.slice(3))));
  return [...propias, ...yt];
}

export type DatosRedes = {
  tv: { id: string; url: string; titulo: string; foto: string } | null;
  shorts: { id: string; url: string; titulo: string; foto: string }[];
  videos: { id: string; url: string; titulo: string; foto: string }[];
  instagram: { href: string; foto: string | null; alt: string }[];
  tiktok: Publicacion[];
};

/**
 * Lo mismo que el módulo de redes de la web: vídeo destacado de 6TO6TV (el que elige el equipo en Home,
 * o el último del canal), Shorts e Instagram (feed de Behold). Lo que se añade a mano en el panel
 * completa Instagram si el feed no responde, y es la única fuente de TikTok.
 */
export async function redesClub(supabase: Cliente, cuantosInstagram = 9): Promise<DatosRedes> {
  const [{ ajustesHome }, { postsInstagram }, { shortsCanal, videosCanal }] = await Promise.all([
    import("@/lib/home"),
    import("@/lib/instagram"),
    import("@/lib/youtube"),
  ]);
  const ajustes = await ajustesHome();
  const [ig, shorts, videos, { data }] = await Promise.all([
    postsInstagram(ajustes.instagram, cuantosInstagram),
    shortsCanal(8),
    videosCanal(6),
    supabase.from("publicaciones_redes").select("id, red, url, imagen_url, titulo").order("publicada_en", { ascending: false }).limit(30),
  ]);
  const manuales = (data ?? []) as Publicacion[];
  const idTv = ajustes.tv?.url?.match(/[?&]v=([A-Za-z0-9_-]{11})/)?.[1];
  const ultimo = videos.find((v) => !shorts.some((s) => s.id === v.id));
  const tv = idTv
    ? { id: idTv, url: ajustes.tv.url!, titulo: ajustes.tv.titulo ?? "", foto: ajustes.tv.foto ?? `https://i.ytimg.com/vi/${idTv}/hqdefault.jpg` }
    : ultimo
      ? { id: ultimo.id, url: `https://www.youtube.com/watch?v=${ultimo.id}`, titulo: ultimo.titulo, foto: ultimo.foto }
      : null;
  const instagram = ig.length
    ? ig
    : manuales.filter((p) => p.red === "instagram").slice(0, cuantosInstagram).map((p) => ({ href: p.url, foto: p.imagen_url, alt: p.titulo ?? "Publicación de Instagram" }));
  return {
    tv,
    shorts,
    videos: videos
      .filter((v) => v.id !== tv?.id && !shorts.some((s) => s.id === v.id))
      .map((v) => ({ id: v.id, url: `https://www.youtube.com/watch?v=${v.id}`, titulo: v.titulo, foto: v.foto })),
    instagram,
    tiktok: manuales.filter((p) => p.red === "tiktok"),
  };
}
