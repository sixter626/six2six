import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export type Short = { id: string; url: string; titulo: string; foto: string };

const CANAL = "https://www.youtube.com/user/6to6TV";

async function idCanal(): Promise<string | null> {
  if (process.env.YOUTUBE_CHANNEL_ID) return process.env.YOUTUBE_CHANNEL_ID;
  const r = await fetch(CANAL, { headers: { "Accept-Language": "es-ES" } });
  if (!r.ok) return null;
  const html = await r.text();
  return html.match(/"externalId":"(UC[\w-]{22})"/)?.[1] ?? html.match(/channel\/(UC[\w-]{22})/)?.[1] ?? null;
}

const decodificar = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/**
 * Últimos Shorts del canal 6to6TV, sin clave: se leen los últimos vídeos del canal (RSS público)
 * y se queda con los que YouTube sirve como Short. Se actualiza como mucho cada hora.
 */
export async function shortsCanal(cuantos = 8): Promise<Short[]> {
  "use cache";
  cacheTag("youtube");
  cacheLife("hours");
  try {
    const canal = await idCanal();
    if (!canal) return [];
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${canal}`);
    if (!r.ok) return [];
    const xml = await r.text();
    const videos = [...xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>[\s\S]*?<\/entry>/g)].map(
      (m) => ({ id: m[1], titulo: decodificar(m[2]) }),
    );
    const marcados = await Promise.all(
      videos.map(async (v) => {
        // Un Short responde en /shorts/ID; un vídeo normal redirige a /watch
        const s = await fetch(`https://www.youtube.com/shorts/${v.id}`, { method: "HEAD", redirect: "manual" }).catch(() => null);
        return s?.status === 200 ? v : null;
      }),
    );
    return marcados
      .filter((v): v is { id: string; titulo: string } => !!v)
      .slice(0, cuantos)
      .map((v) => ({ ...v, url: `https://www.youtube.com/shorts/${v.id}`, foto: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` }));
  } catch {
    return [];
  }
}
