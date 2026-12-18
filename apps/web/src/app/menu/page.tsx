import { MenuMovil } from "@/vistas/menu-movil";
import { enlaceEuropeTour } from "@/lib/eventos";
import { MenuDesplegables } from "@/components/web/menu-desplegables";

export const metadata = { title: "Menú · SIX2SIX" };

// Menú móvil a pantalla completa (canvas "Menú abierto · Móvil"): Europe Tour y Sobre 6to6 desplegables.
export default async function Menu() {
  const proxima = await enlaceEuropeTour();
  const d = {
    verde: "#00904F",
    hrefEuropeTour: proxima,
    subET: [
      { titulo: "Próxima edición", texto: "La siguiente salida del Europe Tour", href: proxima },
      { titulo: "Qué es ET", texto: "Llegar antes no es lo que cuenta", href: "/europe-tour/que-es-et" },
      { titulo: "Ediciones pasadas", texto: "Todas las ediciones, año a año", href: "/europe-tour/ediciones-pasadas" },
    ],
    sub: [
      { titulo: "Qué es 6to6", texto: "La Comunidad del Automóvil Deportivo", href: "/que-es-6to6" },
      { titulo: "Historia", texto: "20 años y 15 Europe Tours", href: "/historia" },
      { titulo: "Sponsors y Partners", texto: "Las marcas que nos acompañan", href: "/sponsors" },
    ],
  };
  return (
    <>
      <MenuMovil d={d} />
      <MenuDesplegables />
    </>
  );
}
