import { MenuMovil } from "@/vistas/menu-movil";
import { eventosWeb } from "@/lib/eventos";

export const metadata = { title: "Menú · SIX2SIX" };

export default async function Menu() {
  const { proximos } = await eventosWeb();
  const et = proximos.find((e) => e.serie === "europe-tour");
  const d = {
    verde: "#00904F",
    hrefEuropeTour: et ? `/eventos/${et.slug}` : "/eventos?tipo=tour",
    sub: [
      { titulo: "Qué es 6to6", texto: "La Comunidad del Automóvil Deportivo", href: "/que-es-6to6" },
      { titulo: "Historia", texto: "20 años y 15 Europe Tours", href: "/historia" },
      { titulo: "La esencia de Europe Tour", texto: "Llegar antes no es lo que cuenta", href: "/la-esencia-europe-tour" },
      { titulo: "Sponsors y Partners", texto: "Las marcas que nos acompañan", href: "/sponsors" },
    ],
  };
  return <MenuMovil d={d} />;
}
