/* eslint-disable @next/next/no-img-element -- fotos de Supabase y redes, ya optimizadas */
import { VideosYouTube } from "@/components/web/videos-youtube";
import type { DatosRedes } from "@/lib/club";

const PLAY = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden>
    <path d="M8 5l12 7-12 7z" />
  </svg>
);
const DEGRADADO =
  "absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0)_35%,rgba(0,0,0,0.75)_100%)]";
const TITULO = "titulo m-0 text-[22px] leading-none";

function Iconos() {
  return (
    <span className="flex items-center gap-4">
      <a
        href="https://www.instagram.com/6to6motor/"
        target="_blank"
        rel="noopener"
        aria-label="Instagram de 6to6"
        className="flex"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          aria-hidden
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.4" cy="6.6" r="1" fill="#FFFFFF" stroke="none" />
        </svg>
      </a>
      <a
        href="https://www.tiktok.com/@6to6motor"
        target="_blank"
        rel="noopener"
        aria-label="TikTok de 6to6"
        className="flex"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="#FFFFFF"
          aria-hidden
        >
          <path d="M16.6 3c.3 2.2 1.7 3.8 4 4v3.1c-1.5.1-2.9-.4-4-1.2v6.2c0 3.4-2.6 5.9-5.8 5.9S5 18.5 5 15.3s2.6-5.8 5.9-5.8c.3 0 .6 0 .9.1v3.2a2.7 2.7 0 0 0-.9-.1 2.6 2.6 0 1 0 2.6 2.6V3h3.1z" />
        </svg>
      </a>
      <a
        href="https://www.youtube.com/user/6to6TV"
        target="_blank"
        rel="noopener"
        aria-label="YouTube de 6to6TV"
        className="flex"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="#FFFFFF"
          aria-hidden
        >
          <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.1V8.9l5.2 3.1L10 15.1z" />
        </svg>
      </a>
    </span>
  );
}

/** 6TO6TV: vídeo destacado y Shorts (se reproducen dentro). "completo" añade más vídeos del canal. */
export function BloqueTV({
  d,
  completo = false,
}: {
  d: DatosRedes;
  completo?: boolean;
}) {
  return (
    <>
      <VideosYouTube />
      {(d.tv || d.shorts.length > 0) && (
        <section id="tv" className="flex flex-col gap-3.5 px-5 pt-9">
          <div className="flex items-center justify-between gap-4">
            <h2 className={TITULO}>6TO6TV</h2>
            <a
              href="https://www.youtube.com/user/6to6TV"
              target="_blank"
              rel="noopener"
              className="text-sm font-bold text-verde"
            >
              Ver canal
            </a>
          </div>
          {d.tv && (
            <a
              href={d.tv.url}
              data-youtube={d.tv.id}
              target="_blank"
              rel="noopener"
              aria-label={`Reproducir ${d.tv.titulo}`}
              className="relative block aspect-video overflow-hidden rounded-[10px] bg-[#1F2124]"
            >
              <img
                src={d.tv.foto}
                alt=""
                className="absolute inset-0 h-full w-full scale-[1.08] object-cover"
              />
              <span className={DEGRADADO} />
              <span className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-verde">
                {PLAY}
              </span>
              <span className="absolute right-[22px] bottom-3.5 left-4 text-sm font-bold">
                {d.tv.titulo}
              </span>
            </a>
          )}
          {d.shorts.length > 0 && (
            <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
              {d.shorts.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  data-youtube={s.id}
                  target="_blank"
                  rel="noopener"
                  aria-label={`Reproducir ${s.titulo}`}
                  className="relative block aspect-[9/16] w-[150px] shrink-0 snap-start overflow-hidden rounded-[10px] bg-[#1F2124]"
                >
                  <img
                    src={s.foto}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <span className={DEGRADADO} />
                  <span className="absolute top-3 left-3 rounded-full bg-white/[0.14] px-2 py-1 text-[10px] font-bold tracking-[0.1em]">
                    SHORT
                  </span>
                  <span className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-verde">
                    {PLAY}
                  </span>
                  <span className="absolute right-3 bottom-3 left-3 line-clamp-3 text-[13px] leading-[1.3] font-bold">
                    {s.titulo}
                  </span>
                </a>
              ))}
            </div>
          )}
          {completo && d.videos.length > 0 && (
            <div className="flex flex-col gap-3 pt-1">
              {d.videos.map((v) => (
                <a
                  key={v.id}
                  href={v.url}
                  data-youtube={v.id}
                  target="_blank"
                  rel="noopener"
                  aria-label={`Reproducir ${v.titulo}`}
                  className="relative block aspect-video overflow-hidden rounded-[10px] bg-[#1F2124]"
                >
                  <img
                    src={v.foto}
                    alt=""
                    className="absolute inset-0 h-full w-full scale-[1.08] object-cover"
                  />
                  <span className={DEGRADADO} />
                  <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-verde">
                    {PLAY}
                  </span>
                  <span className="absolute right-[22px] bottom-3.5 left-4 text-sm font-bold">
                    {v.titulo}
                  </span>
                </a>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}

/** Instagram reciente de @6to6motor, en filas completas de 3. */
export function BloqueInstagram({ d }: { d: DatosRedes }) {
  const ig =
    d.instagram.length >= 3
      ? d.instagram.slice(0, d.instagram.length - (d.instagram.length % 3))
      : d.instagram;
  return (
    <section id="instagram" className="flex flex-col gap-[18px] px-5 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className={TITULO}>@6to6motor</h2>
        <Iconos />
      </div>
      {ig.length > 0 ? (
        <div className="grid grid-cols-3 gap-1.5">
          {ig.map((i, n) => (
            <a
              key={i.href + n}
              href={i.href}
              target="_blank"
              rel="noopener"
              aria-label={i.alt}
              className="relative block aspect-[3/4] overflow-hidden rounded-[10px] bg-[#1F2124]"
            >
              {i.foto && (
                <img
                  src={i.foto}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </a>
          ))}
        </div>
      ) : null}
      <a
        href="https://www.instagram.com/6to6motor/"
        target="_blank"
        rel="noopener"
        className="text-sm font-bold text-verde"
      >
        Síguenos en Instagram
      </a>
    </section>
  );
}

/** Módulo de redes completo, igual que en la web (pantalla En redes). */
export function ModuloRedes({
  d,
  completo = false,
}: {
  d: DatosRedes;
  completo?: boolean;
}) {
  return (
    <>
      <BloqueTV d={d} completo={completo} />
      <BloqueInstagram d={d} />
      {completo && d.tiktok.length > 0 && (
        <section className="flex flex-col gap-3.5 px-5 pt-10">
          <div className="flex items-center justify-between gap-4">
            <h2 className={TITULO}>TikTok</h2>
            <a
              href="https://www.tiktok.com/@6to6motor"
              target="_blank"
              rel="noopener"
              className="text-sm font-bold text-verde"
            >
              Ver perfil
            </a>
          </div>
          <div className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
            {d.tiktok.map((t) => (
              <a
                key={t.id}
                href={t.url}
                target="_blank"
                rel="noopener"
                className="relative block aspect-[9/16] w-[150px] shrink-0 snap-start overflow-hidden rounded-[10px] bg-[#1F2124]"
              >
                {t.imagen_url && (
                  <img
                    src={t.imagen_url}
                    alt={t.titulo ?? ""}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
                <span className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-verde">
                  {PLAY}
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
