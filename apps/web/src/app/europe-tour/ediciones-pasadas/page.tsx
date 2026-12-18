import { Pie } from "@/components/web/pie";
import { Destacado } from "@/components/web/destacado";
import { NavEuropeTour } from "@/components/web/pagina";
import { RejillaPasados } from "@/components/web/rejilla-pasados";
import { eventosWeb, type Evento } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";
import { lugaresEdicion } from "@/lib/lugares-et";
import { VideosEuropeTour } from "@/components/web/videos-europe-tour";

// Europe Tour · Ediciones pasadas: como Eventos, pero solo con los Europe Tour ya celebrados.
// Todos se llaman "Europe Tour", así que cada tarjeta se titula con su año. Sin próximos.
export const metadata = { title: "Ediciones pasadas · Europe Tour · SIX2SIX" };

const esEuropeTour = (e: Evento) => e.serie === "et" || e.serie === "europe-tour" || /^europe tour/i.test(e.titulo);
const anio = (e: Evento) => String(new Date(e.fecha_inicio).getFullYear());
const foto = (e: Evento) => (e.hero_tipo === "imagen" ? e.hero_url : null) ?? e.poster_url;

// Europe Tour en cifras, encima de las ediciones
const CIFRAS = [
  ["15", "ediciones"],
  ["50K", "kilómetros"],
  ["25", "países"],
  ["750", "coches"],
  ["550", "Sixters"],
];

export default async function EdicionesPasadas() {
  const { pasados } = await eventosWeb();
  const ediciones = pasados.filter(esEuropeTour);
  const [ultima] = ediciones;
  return (
    <div className="min-h-screen bg-negro text-blanco">
      {ultima ? (
        <Destacado e={ultima} sello="ÚLTIMA EDICIÓN" meta={`Europe Tour · ${fechaEvento(ultima.fecha_inicio, ultima.fecha_fin)}`} titulo={anio(ultima)} />
      ) : null}
      <div className="mt-6 md:mt-10">
        <NavEuropeTour actual="/europe-tour/ediciones-pasadas" oscuro />
      </div>
      <RejillaPasados
        titulo="Ediciones pasadas"
        encima={
          <dl className="mb-6 grid grid-cols-2 gap-x-4 gap-y-7 border-b border-white/[0.14] pb-6 md:mb-8 md:grid-cols-5 md:gap-6 md:pb-8">
            {CIFRAS.map(([v, l]) => (
              <div key={l} className="flex flex-col gap-1.5">
                <dt className="titulo text-[44px] leading-none md:text-[72px]">{v}</dt>
                <dd className="text-[15px] text-gris">{l}</dd>
              </div>
            ))}
          </dl>
        }
        items={ediciones.map((e) => ({ id: e.id, slug: e.slug, nombre: anio(e), fecha: fechaEvento(e.fecha_inicio, e.fecha_fin), foto: foto(e), paises: lugaresEdicion(anio(e)) }))}
      />
      <VideosEuropeTour />
      <Pie />
    </div>
  );
}
