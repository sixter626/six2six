import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { exigirMiembro } from "@/lib/app";
import { DIFICULTAD, TIPOS_RUTA, TRAFICO, type Ruta } from "@/lib/club";
import { BarraApp } from "@/components/app/barra";
import { CabeceraClub, Puntos, TituloSeccion } from "@/components/app/club";
import { BOTON_BLANCO, BOTON_BORDE, PANTALLA, TEXTO } from "@/components/app/estilos";

export const metadata = { title: "Ruta · SIX2SIX" };

/** Lee los puntos del GPX y los dibuja como una línea (sin mapa de fondo). */
async function trazado(url: string | null) {
  if (!url) return null;
  try {
    const gpx = await (await fetch(url, { cache: "force-cache" })).text();
    const pts = [...gpx.matchAll(/<(?:trkpt|rtept)[^>]*lat="([-\d.]+)"[^>]*lon="([-\d.]+)"/g)].map((m) => [Number(m[2]), Number(m[1])]);
    if (pts.length < 2) return null;
    const paso = Math.max(1, Math.floor(pts.length / 600));
    const lista = pts.filter((_, i) => i % paso === 0);
    const xs = lista.map((p) => p[0]), ys = lista.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.cos(((y0 + y1) / 2) * (Math.PI / 180));
    const ancho = (x1 - x0) * k || 1e-6, alto = y1 - y0 || 1e-6;
    const W = 350, H = 300, m = 24;
    const e = Math.min((W - 2 * m) / ancho, (H - 2 * m) / alto);
    const ox = (W - ancho * e) / 2, oy = (H - alto * e) / 2;
    const xy = lista.map(([x, y]) => [ox + (x - x0) * k * e, H - (oy + (y - y0) * e)]);
    return { d: "M" + xy.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L"), ini: xy[0], fin: xy[xy.length - 1] };
  } catch {
    return null;
  }
}

async function Ficha({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase } = await exigirMiembro();
  const { data } = await supabase.from("rutas").select("*").eq("slug", slug).maybeSingle();
  if (!data) notFound();
  const r = data as Ruta;
  const t = await trazado(r.gpx_url);

  return (
    <>
      <CabeceraClub eyebrow={[r.region, r.anios].filter(Boolean).join(" · ")} titulo={r.nombre} />
      <div className="relative mx-5 mt-4 overflow-hidden rounded-[5px] bg-[#121314]">
        {t ? (
          <svg viewBox="0 0 350 300" className="block h-auto w-full" role="img" aria-label={`Track de ${r.nombre}`}>
            <path d="M0 50H350M0 100H350M0 150H350M0 200H350M0 250H350M50 0V300M100 0V300M150 0V300M200 0V300M250 0V300M300 0V300" stroke="rgba(255,255,255,0.05)" />
            <path d={t.d} fill="none" stroke="#00904F" strokeWidth="10" strokeOpacity="0.25" strokeLinecap="round" strokeLinejoin="round" />
            <path d={t.d} fill="none" stroke="#3BE28A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={t.ini[0]} cy={t.ini[1]} r="6" fill="#FFFFFF" />
            <circle cx={t.fin[0]} cy={t.fin[1]} r="6" fill="#00904F" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          r.foto_url && <img src={r.foto_url} alt="" className="aspect-[4/3] w-full object-cover" />
        )}
      </div>
      <div className="grid grid-cols-3 gap-2 px-5 pt-3">
        {[
          ["DISTANCIA", r.km ? `${r.km} km` : "—"],
          ["DURACIÓN", r.duracion ?? "—"],
          ["DESNIVEL", r.desnivel ? `+${r.desnivel.toLocaleString("es-ES")} m` : "—"],
        ].map(([k, v]) => (
          <span key={k} className="flex flex-col gap-0.5 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-3">
            <span className="text-[10px] tracking-[0.2em] text-gris">{k}</span>
            <span className="text-[15px] font-semibold">{v}</span>
          </span>
        ))}
      </div>
      <div className="mx-5 mt-2 flex gap-3 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-3.5">
        {[
          ["DIFICULTAD", DIFICULTAD[r.dificultad ?? 0] || "—", r.dificultad],
          ["TRÁFICO", TRAFICO[r.trafico ?? 0] || "—", r.trafico],
        ].map(([k, v, n]) => (
          <span key={k as string} className="flex flex-1 flex-col gap-1.5">
            <span className="text-[10px] tracking-[0.18em] text-gris">{k}</span>
            <Puntos n={n as number | null} />
            <span className="text-xs text-[#B4B8BC]">{v}</span>
          </span>
        ))}
        <span className="flex flex-1 flex-col gap-1.5">
          <span className="text-[10px] tracking-[0.18em] text-gris">TIPO</span>
          <span className="h-2" />
          <span className="text-xs text-[#B4B8BC]">{r.tipo ? TIPOS_RUTA[r.tipo] : "—"}</span>
        </span>
      </div>
      {r.descripcion && <p className={`${TEXTO} px-5 pt-4 whitespace-pre-line`}>{r.descripcion}</p>}
      <div className="flex flex-col gap-2.5 px-5 pt-5">
        {r.gpx_url && (
          <a href={r.gpx_url} download className={BOTON_BLANCO}>
            <Download size={20} aria-hidden /> Descargar track (GPX)
          </a>
        )}
        {r.maps_url && (
          <a href={r.maps_url} target="_blank" rel="noopener" className={BOTON_BORDE}>
            Abrir en Google Maps
          </a>
        )}
      </div>
      {r.anios && (
        <>
          <TituloSeccion texto="Hemos hecho esta ruta en" />
          <div className="flex flex-wrap gap-1.5 px-5 pt-2.5">
            {r.anios.split(/[·,\s]+/).filter(Boolean).map((a) => (
              <span key={a} className="rounded-[5px] border border-white/[0.08] bg-superficie-oscura px-2.5 py-1.5 text-xs font-semibold">
                {a}
              </span>
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default function PaginaRuta({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/rutas" />
      <Suspense fallback={null}>
        <Ficha params={params} />
      </Suspense>
    </main>
  );
}
