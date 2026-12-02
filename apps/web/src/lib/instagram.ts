import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export type PostInstagram = { href: string; foto: string | null; alt: string };

type PostBehold = {
  permalink: string;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  prunedCaption?: string;
  caption?: string;
  sizes?: Record<string, { mediaUrl?: string }>;
};

/**
 * Últimas publicaciones de @6to6motor a partir del feed JSON de Behold.
 * Se consulta como mucho una vez por hora (el plan gratuito cuenta cada consulta).
 */
export async function postsInstagram(feed: string | undefined, cuantos = 6): Promise<PostInstagram[]> {
  "use cache";
  cacheTag("instagram");
  cacheLife("hours");
  if (!feed || !/^https:\/\/feeds\.behold\.so\//.test(feed)) return [];
  try {
    const r = await fetch(feed);
    if (!r.ok) return [];
    const j = (await r.json()) as { posts?: PostBehold[] } | PostBehold[];
    const posts = Array.isArray(j) ? j : (j.posts ?? []);
    return posts.slice(0, cuantos).map((p) => ({
      href: p.permalink,
      foto: p.sizes?.medium?.mediaUrl ?? p.sizes?.large?.mediaUrl ?? p.thumbnailUrl ?? (p.mediaType === "VIDEO" ? null : (p.mediaUrl ?? null)),
      alt: (p.prunedCaption ?? p.caption ?? "Publicación de Instagram").slice(0, 120),
    }));
  } catch {
    return [];
  }
}
