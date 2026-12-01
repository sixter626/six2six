import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { clientePublico } from "@/lib/supabase/publico";

export type Post = {
  id: string;
  slug: string;
  titulo: string;
  extracto: string | null;
  contenido: string | null;
  portada_url: string | null;
  video_url: string | null;
  categoria: "eventos" | "cronicas" | "sponsors" | "comunidad" | "historia";
  exclusivo: boolean;
  publicado_en: string;
  autor_nombre: string | null;
  lectura_min: number | null;
  evento_id: string | null;
};

export const CATEGORIAS: Record<string, string> = {
  eventos: "Eventos",
  cronicas: "Crónicas",
  sponsors: "Sponsors",
  comunidad: "Comunidad",
  historia: "Historia",
};

const CAMPOS_LISTA =
  "id, slug, titulo, extracto, portada_url, video_url, categoria, exclusivo, publicado_en, autor_nombre, lectura_min, evento_id";
const CAMPOS_POST =
  "id, slug, titulo, extracto, contenido, portada_url, video_url, categoria, exclusivo, publicado_en, autor_nombre, lectura_min, evento_id";

export async function postsWeb(): Promise<Post[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  const { data } = await clientePublico()
    .from("posts")
    .select(CAMPOS_LISTA)
    .not("publicado_en", "is", null)
    .order("publicado_en", { ascending: false });
  return (data ?? []).map((p) => ({ ...p, contenido: null })) as Post[];
}

export const POR_PAGINA = 12;

/**
 * Una página de News, opcionalmente filtrada por categoría.
 * Sin filtro, el artículo más reciente va aparte como destacado (solo en la página 1).
 */
export async function paginaNews(categoria: string | null, pagina: number) {
  const todos = await postsWeb();
  const destacado = categoria ? null : (todos[0] ?? null);
  const lista = categoria ? todos.filter((p) => p.categoria === categoria) : todos.slice(1);
  const total = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const actual = Math.min(Math.max(1, pagina), total);
  return {
    destacado: actual === 1 ? destacado : null,
    posts: lista.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA),
    pagina: actual,
    total,
  };
}

export async function postPorSlug(slug: string): Promise<Post | null> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  const { data } = await clientePublico().from("posts").select(CAMPOS_POST).eq("slug", slug).maybeSingle();
  return (data as Post) ?? null;
}

export type Sponsor = {
  id: string;
  nombre: string;
  nivel: "main" | "premium" | "partner" | "colaborador";
  logo_url: string | null;
  texto: string | null;
  web_url: string | null;
};

export async function sponsorsWeb(): Promise<Sponsor[]> {
  "use cache";
  cacheTag("sponsors");
  cacheLife("hours");
  const { data } = await clientePublico()
    .from("patrocinadores")
    .select("id, nombre, nivel, logo_url, texto, web_url")
    .eq("activo", true)
    .order("orden");
  return (data ?? []) as Sponsor[];
}
