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

const CAMPOS_POST =
  "id, slug, titulo, extracto, contenido, portada_url, video_url, categoria, exclusivo, publicado_en, autor_nombre, lectura_min, evento_id";

export async function postsWeb(): Promise<Post[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("hours");
  const { data } = await clientePublico()
    .from("posts")
    .select(CAMPOS_POST)
    .not("publicado_en", "is", null)
    .order("publicado_en", { ascending: false });
  return (data ?? []) as Post[];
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
