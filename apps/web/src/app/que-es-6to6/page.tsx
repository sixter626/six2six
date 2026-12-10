import Link from "next/link";
import { CabeceraPagina, Cifras, Foto, NavSobre, Pagina } from "@/components/web/pagina";

export const metadata = { title: "Qué es 6to6 · SIX2SIX" };

const CIFRAS = [
  { valor: "2006", label: "fundada en Barcelona" },
  { valor: "20", label: "años de eventos" },
  { valor: "+4.500", label: "Sixters en la comunidad" },
  { valor: "15", label: "ediciones del Europe Tour" },
];
const TIPOS = [
  { titulo: "Rutas", texto: "Un día de carretera, curvas y gastronomía." },
  { titulo: "Tours", texto: "Varios días por Europa, con el Europe Tour al frente." },
  { titulo: "Trackdays", texto: "Circuito para conocer tu coche a fondo." },
  { titulo: "Galas", texto: "La comunidad, reunida fuera de la carretera." },
];

export default function QueEs() {
  return (
    <Pagina>
      <CabeceraPagina antetitulo="BARCELONA · 2006" titulo="Qué es 6to6" entradilla="La Comunidad del Automóvil Deportivo." />
      <NavSobre actual="/que-es-6to6" />
      <main>
        <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-12 md:py-24">
          <p className="max-w-4xl text-2xl leading-snug font-medium md:text-[32px]">
            Algo más que eventos de motor: un estilo de vida que crea experiencias únicas en torno al coche deportivo.
          </p>
        </section>
        <section className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 pb-20 md:grid-cols-2 md:px-12">
          <Foto etiqueta="FOTO · PRIMEROS EVENTOS" className="aspect-[4/3]" />
          <div className="flex flex-col gap-5">
            <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">NUESTRO ORIGEN</span>
            <h2 className="titulo text-4xl md:text-5xl">Nacida en 2006</h2>
            <p className="text-lg text-gris-oscuro">
              6to6 Motor nació con un propósito: ofrecer a los propietarios de coches deportivos un evento pionero y alternativo. Hoy es referente del
              sector gracias a una imagen de marca y un calendario de eventos consolidados.
            </p>
            <p className="text-lg text-gris-oscuro">
              Desde hace 20 años organizamos eventos vinculados al automóvil deportivo de alta gama, y nos hemos convertido en la comunidad de
              propietarios y seguidores más extensa del panorama automovilístico nacional.
            </p>
          </div>
        </section>
        <section className="bg-negro px-5 py-16 text-blanco md:px-12 md:py-20">
          <div className="mx-auto max-w-[1344px]">
            <Cifras cifras={CIFRAS} oscuro />
          </div>
        </section>
        <section className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-20 md:grid-cols-2 md:px-12">
          <div className="flex flex-col gap-5 md:order-2">
            <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">EL AMBIENTE</span>
            <h2 className="titulo text-4xl md:text-5xl">Un estilo de vida</h2>
            <p className="text-lg text-gris-oscuro">
              El ambiente que se crea entre los participantes convierte cada evento en una experiencia inolvidable, y es lo que ha forjado el carácter
              propio de la marca.
            </p>
          </div>
          <Foto etiqueta="FOTO · GRUPO DE SIXTERS" className="aspect-[4/3]" />
        </section>
        <section className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 pb-24 md:px-12">
          <div className="flex max-w-3xl flex-col gap-4">
            <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">TODO EL AÑO</span>
            <h2 className="titulo text-4xl md:text-5xl">De una ruta anual a un calendario completo</h2>
            <p className="text-lg text-gris-oscuro">
              Al principio la ruta anual era el eje de todo. El crecimiento de la comunidad nos llevó a sumar eventos nacionales e internacionales, y hoy
              los Sixters disfrutan de jornadas de conducción y actividades únicas a lo largo de todo el año.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TIPOS.map((t) => (
              <div key={t.titulo} className="flex aspect-[3/4] flex-col justify-end gap-2 rounded-[10px] bg-negro p-6 text-blanco">
                <span className="titulo text-3xl">{t.titulo}</span>
                <span className="text-gris">{t.texto}</span>
              </div>
            ))}
          </div>
          <Link href="/eventos" className="self-start rounded-full bg-verde px-8 py-4 font-bold text-blanco">
            Ver eventos
          </Link>
        </section>
        <section className="grid gap-px bg-linea md:grid-cols-2">
          <Link href="/historia" className="flex flex-col gap-2 bg-blanco p-10 hover:bg-superficie md:p-14">
            <span className="text-xs font-bold tracking-[0.16em] text-gris-oscuro">SIGUE LEYENDO · 2006 – 2026</span>
            <span className="titulo text-4xl">Historia</span>
          </Link>
          <Link href="/la-esencia-europe-tour" className="flex flex-col gap-2 bg-blanco p-10 hover:bg-superficie md:p-14">
            <span className="text-xs font-bold tracking-[0.16em] text-gris-oscuro">EUROPE TOUR</span>
            <span className="titulo text-4xl">La esencia</span>
          </Link>
        </section>
      </main>
    </Pagina>
  );
}
