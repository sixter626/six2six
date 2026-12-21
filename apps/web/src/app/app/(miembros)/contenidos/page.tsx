import { Suspense } from "react";
import { FolderOpen } from "lucide-react";
import { exigirMiembro } from "@/lib/app";
import { BarraApp } from "@/components/app/barra";
import { CabeceraClub, Filtros, TituloSeccion } from "@/components/app/club";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Contenidos · SIX2SIX" };

type Carpeta = { id: string; titulo: string; tipo: string; serie: string | null; fecha_inicio: string; poster_url: string | null; hero_url: string | null; drive_url: string };

const mes = (iso: string) => new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "Europe/Madrid" }).format(new Date(iso)).replace(".", "");
const esVideo = (u: string | null) => !!u && /\.(mp4|webm|mov)(\?|$)/i.test(u);

async function Lista({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "" } = await searchParams;
  const { supabase } = await exigirMiembro();
  const { data } = await supabase.rpc("contenidos_eventos");
  const todas = (data ?? []) as Carpeta[];
  const anio = (c: Carpeta) => String(new Date(c.fecha_inicio).getFullYear());
  const anios = [...new Set(todas.map(anio))];
  const lista = todas.filter((c) => (f === "et" ? c.serie === "et" : f === "rutas" ? c.tipo === "ruta" : f ? anio(c) === f : true));
  const grupos = [...new Set(lista.map(anio))].map((a) => ({ a, carpetas: lista.filter((c) => anio(c) === a) }));

  return (
    <>
      <CabeceraClub eyebrow="Fotos y vídeos originales" titulo="Contenidos" />
      <p className="px-5 pt-2.5 text-sm leading-normal font-light text-[#B4B8BC]">
        Las carpetas originales de cada evento, en alta resolución. Se abren en Google Drive.
      </p>
      <Filtros
        base="/app/contenidos"
        actual={f}
        opciones={[{ valor: "", texto: "Todos" }, ...anios.slice(0, 4).map((a) => ({ valor: a, texto: a })), { valor: "et", texto: "Europe Tour" }, { valor: "rutas", texto: "Rutas" }]}
      />
      {grupos.map((g) => (
        <section key={g.a}>
          <TituloSeccion texto={g.a} />
          <div className="flex flex-col gap-2.5 px-5 pt-3">
            {g.carpetas.map((c) => {
              const img = c.poster_url ?? (esVideo(c.hero_url) ? null : c.hero_url);
              return (
                <a key={c.id} href={c.drive_url} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-2.5">
                  <span className="h-16 w-[86px] shrink-0 overflow-hidden rounded-[3px] bg-[#2A2C2F]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img && <img src={img} alt="" className="h-full w-full object-cover" />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[15px] font-semibold">{c.titulo}</span>
                    <span className="text-xs text-gris capitalize">{mes(c.fecha_inicio)}</span>
                  </span>
                  <span className="flex items-center gap-1.5 pr-1 text-xs font-bold text-verde">
                    <FolderOpen size={16} aria-hidden /> Drive
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      ))}
      {lista.length === 0 && <p className="px-5 pt-6 text-[13px] text-gris">Todavía no hay carpetas publicadas.</p>}
    </>
  );
}

export default function Contenidos({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/club" />
      <Suspense fallback={null}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
