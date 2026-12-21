import { Suspense } from "react";
import { Play } from "lucide-react";
import { exigirMiembro } from "@/lib/app";
import { PERFILES_REDES, publicacionesRedes } from "@/lib/club";
import { BarraApp } from "@/components/app/barra";
import { CabeceraClub, Filtros, TituloSeccion } from "@/components/app/club";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "En redes · SIX2SIX" };

async function Lista({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "" } = await searchParams;
  const { supabase } = await exigirMiembro();
  const todas = await publicacionesRedes(supabase);
  const redes = f ? PERFILES_REDES.filter((r) => r.red === f) : PERFILES_REDES;

  return (
    <>
      <CabeceraClub eyebrow="@6to6motor" titulo="En redes" />
      <Filtros base="/app/redes" actual={f} opciones={[{ valor: "", texto: "Todas" }, ...PERFILES_REDES.map((r) => ({ valor: r.red, texto: r.texto }))]} />
      {redes.map((r) => {
        const pubs = todas.filter((p) => p.red === r.red);
        return (
          <section key={r.red}>
            <TituloSeccion texto={r.texto} enlace={{ href: r.url, texto: "Abrir" }} />
            {pubs.length ? (
              <div className={`grid gap-[3px] px-5 pt-3 ${r.red === "youtube" ? "grid-cols-1 gap-3" : "grid-cols-3"}`}>
                {pubs.slice(0, r.red === "youtube" ? 3 : 9).map((p) => (
                  <a key={p.id} href={p.url} target="_blank" rel="noopener" className={`relative block overflow-hidden rounded-[2px] bg-[#2A2C2F] ${r.red === "youtube" ? "aspect-video" : r.red === "tiktok" ? "aspect-[9/16]" : "aspect-square"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.imagen_url && <img src={p.imagen_url} alt={p.titulo ?? ""} className="h-full w-full object-cover" />}
                    {r.red !== "instagram" && <Play size={18} className="absolute right-2 bottom-2 fill-blanco" aria-hidden />}
                  </a>
                ))}
              </div>
            ) : (
              <a href={r.url} target="_blank" rel="noopener" className="mx-5 mt-3 flex h-12 items-center justify-center rounded-[5px] border border-white/[0.08] bg-superficie-oscura text-[13px] font-semibold">
                Ver {r.texto}
              </a>
            )}
          </section>
        );
      })}
    </>
  );
}

export default function Redes({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/club" />
      <Suspense fallback={null}>
        <Lista searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
