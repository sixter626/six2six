import "server-only";

// Lectura del blog de Wix con la clave de API (variables WIX_API_KEY y WIX_SITE_ID en Vercel).
const API = "https://www.wixapis.com/blog/v3";

export function cabeceras() {
  const clave = process.env.WIX_API_KEY;
  const sitio = process.env.WIX_SITE_ID;
  if (!clave || !sitio) throw new Error("Faltan WIX_API_KEY o WIX_SITE_ID en las variables de entorno de Vercel.");
  return { Authorization: clave, "wix-site-id": sitio, Accept: "application/json" };
}

export type PostWix = {
  id: string;
  title: string;
  excerpt?: string;
  slug: string;
  firstPublishedDate?: string;
  lastPublishedDate?: string;
  categoryIds?: string[];
  hashtags?: string[];
  media?: { wixMedia?: { image?: { id?: string; url?: string } }; embedMedia?: { thumbnail?: { url?: string } } };
  richContent?: { nodes?: NodoRicos[] };
  contentText?: string;
  minutesToRead?: number;
};

type NodoRicos = {
  type: string;
  nodes?: NodoRicos[];
  textData?: { text?: string };
  headingData?: { level?: number };
  imageData?: { image?: { src?: { id?: string; url?: string } }; altText?: string; caption?: string };
  videoData?: { video?: { src?: { url?: string; id?: string } } };
  galleryData?: { items?: { image?: { media?: { src?: { id?: string; url?: string } } } }[] };
};

export async function listarPostsWix(offset: number, limite: number) {
  const url = `${API}/posts?paging.limit=${limite}&paging.offset=${offset}&fieldsets=RICH_CONTENT&fieldsets=CONTENT_TEXT&sort=PUBLISHED_DATE_ASC`;
  const r = await fetch(url, { headers: cabeceras(), cache: "no-store" });
  if (!r.ok) throw new Error(`Wix respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = (await r.json()) as { posts: PostWix[]; metaData?: { total?: number }; pagingMetadata?: { total?: number } };
  return { posts: j.posts ?? [], total: j.metaData?.total ?? j.pagingMetadata?.total ?? null };
}

export async function categoriasWix(): Promise<Record<string, string>> {
  const r = await fetch(`${API}/categories?paging.limit=100`, { headers: cabeceras(), cache: "no-store" });
  if (!r.ok) return {};
  const j = (await r.json()) as { categories?: { id: string; label?: string; title?: string }[] };
  return Object.fromEntries((j.categories ?? []).map((c) => [c.id, c.label ?? c.title ?? ""]));
}

/** Convierte una referencia de imagen de Wix en URL pública. */
export function urlImagenWix(ref?: { id?: string; url?: string }): string | null {
  if (!ref) return null;
  const v = ref.url || ref.id || "";
  if (!v) return null;
  if (v.startsWith("http")) return v;
  const m = v.match(/^wix:image:\/\/v1\/([^/]+)/);
  const id = m ? m[1] : v;
  return `https://static.wixstatic.com/media/${id}`;
}

function texto(n: NodoRicos): string {
  if (n.type === "TEXT") return n.textData?.text ?? "";
  return (n.nodes ?? []).map(texto).join("");
}

/** Pasa el contenido de Wix (Ricos) a nuestro formato: párrafos, "## " subtítulos, "> " citas, "![](url)" imágenes. */
export function ricosATexto(nodos: NodoRicos[] = []): { texto: string; imagenes: string[] } {
  const bloques: string[] = [];
  const imagenes: string[] = [];
  const recorrer = (lista: NodoRicos[]) => {
    for (const n of lista) {
      switch (n.type) {
        case "PARAGRAPH": {
          const t = texto(n).trim();
          if (t) bloques.push(t);
          break;
        }
        case "HEADING": {
          const t = texto(n).trim();
          if (t) bloques.push(`## ${t}`);
          break;
        }
        case "BLOCKQUOTE": {
          const t = texto(n).trim();
          if (t) bloques.push(`> ${t}`);
          break;
        }
        case "BULLETED_LIST":
        case "ORDERED_LIST": {
          const items = (n.nodes ?? []).map((li) => texto(li).trim()).filter(Boolean);
          if (items.length) bloques.push(items.map((i) => `• ${i}`).join("\n"));
          break;
        }
        case "IMAGE": {
          const u = urlImagenWix(n.imageData?.image?.src);
          if (u) {
            imagenes.push(u);
            bloques.push(`![${n.imageData?.caption ?? n.imageData?.altText ?? ""}](${u})`);
          }
          break;
        }
        case "GALLERY": {
          for (const it of n.galleryData?.items ?? []) {
            const u = urlImagenWix(it.image?.media?.src);
            if (u) {
              imagenes.push(u);
              bloques.push(`![](${u})`);
            }
          }
          break;
        }
        case "VIDEO": {
          const u = n.videoData?.video?.src?.url;
          if (u) bloques.push(`@video ${u}`);
          break;
        }
        default:
          if (n.nodes?.length) recorrer(n.nodes);
      }
    }
  };
  recorrer(nodos);
  return { texto: bloques.join("\n\n"), imagenes };
}
