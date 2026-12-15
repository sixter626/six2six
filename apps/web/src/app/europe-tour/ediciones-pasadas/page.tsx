import { Pie } from "@/components/web/pie";
import { Destacado } from "@/components/web/destacado";
import { NavEuropeTour } from "@/components/web/pagina";
import { RejillaPasados } from "@/components/web/rejilla-pasados";
import { eventosWeb, type Evento } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";

// Europe Tour · Ediciones pasadas: como Eventos, pero solo con los Europe Tour ya celebrados.
// Todos se llaman "Europe Tour", así que cada tarjeta se titula con su año. Sin próximos.
export const metadata = { title: "Ediciones pasadas · Europe Tour · SIX2SIX" };

const esEuropeTour = (e: Evento) => e.serie === "et" || e.serie === "europe-tour" || /^europe tour/i.test(e.titulo);
const anio = (e: Evento) => String(new Date(e.fecha_inicio).getFullYear());
const foto = (e: Evento) => (e.hero_tipo === "imagen" ? e.hero_url : null) ?? e.poster_url;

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
        items={ediciones.map((e) => ({ id: e.id, slug: e.slug, nombre: anio(e), fecha: fechaEvento(e.fecha_inicio, e.fecha_fin), foto: foto(e) }))}
      />
      <Pie />
    </div>
  );
}
