import type { ReactNode } from "react";

// Hero a sangre con foto o vídeo, degradado y contenido abajo.
export function Hero({
  imagen,
  video,
  alto = "min-h-[640px] md:min-h-[86vh]",
  children,
}: {
  imagen?: string | null;
  video?: string | null;
  alto?: string;
  children: ReactNode;
}) {
  return (
    <section className={`relative flex ${alto} flex-col justify-end overflow-hidden bg-[#1E2023] text-blanco`}>
      {video ? (
        <video src={video} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
      ) : imagen ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imagen} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/0 to-black/80" />
      <div className="relative px-5 pb-12 pt-32 md:px-12 md:pb-16">{children}</div>
    </section>
  );
}
