import { videosLista, LISTA_EUROPE_TOUR } from "@/lib/youtube";
import { VideosYouTube } from "./videos-youtube";

// Módulo "Europe Tour en vídeo": los 4 vídeos más recientes de la lista "Europe Tour Videos"
// del canal de YouTube. Se reproducen dentro de su propia tarjeta.
export async function VideosEuropeTour({ oscuro = true }: { oscuro?: boolean }) {
  const videos = await videosLista(LISTA_EUROPE_TOUR, 4);
  if (!videos.length) return null;
  return (
    <section className={`border-t ${oscuro ? "border-white/[0.14] bg-negro text-blanco" : "border-linea bg-blanco text-negro"}`}>
      <div className="flex flex-col gap-6 px-5 py-14 md:px-10 md:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="titulo text-[26px] md:text-[32px]">Europe Tour en vídeo</h2>
          <a
            href={`https://www.youtube.com/playlist?list=${LISTA_EUROPE_TOUR}`}
            target="_blank"
            rel="noopener"
            className="text-sm font-bold text-verde"
          >
            Ver todos en YouTube ↗
          </a>
        </div>
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-4">
          {videos.map((v) => (
            <div key={v.id} className="flex flex-col gap-3">
              <a
                href={`https://www.youtube.com/watch?v=${v.id}`}
                data-youtube={v.id}
                aria-label={v.titulo}
                className="group relative flex aspect-video items-center justify-center overflow-hidden rounded-[10px] bg-[#1F2124]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={v.foto} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                <span className="absolute inset-0 bg-black/25" />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-blanco/90 text-negro">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </a>
              <span className="text-[15px] font-bold leading-snug">{v.titulo}</span>
            </div>
          ))}
        </div>
      </div>
      <VideosYouTube />
    </section>
  );
}
