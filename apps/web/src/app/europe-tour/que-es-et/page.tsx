import Link from "next/link";
import { CabeceraPagina, Foto, NavEuropeTour, Pagina } from "@/components/web/pagina";
import { VideosEuropeTour } from "@/components/web/videos-europe-tour";

export const metadata = { title: "Qué es ET · Europe Tour · SIX2SIX" };

const PILARES = [
  { titulo: "Conducción", texto: "Montaña, circuito y autopista: el coche y el piloto ante todo tipo de condiciones." },
  { titulo: "Cultura del motor", texto: "Visitas y actividades donde la cultura automovilística es protagonista." },
  { titulo: "Gastronomía y relax", texto: "Buena mesa y descanso, parte del día a día de cada ruta." },
];
const NOVEDADES = ["Aston Martin Valhalla", "Lamborghini Temerario", "Ferrari 296 Speciale", "Ferrari 12Cilindri"];

function Bloque({ ante, titulo, children, foto, invertir = false }: { ante: string; titulo: string; children: React.ReactNode; foto: string; invertir?: boolean }) {
  return (
    <section className="mx-auto grid items-center gap-10 px-5 py-14 md:grid-cols-2 md:px-10">
      <div className={`flex flex-col gap-5 ${invertir ? "md:order-2" : ""}`}>
        <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">{ante}</span>
        <h2 className="titulo text-4xl md:text-5xl">{titulo}</h2>
        {children}
      </div>
      <Foto etiqueta={foto} className="aspect-[4/3]" />
    </section>
  );
}

export default function QueEsET() {
  return (
    <Pagina>
      <CabeceraPagina antetitulo="EUROPE TOUR" titulo="Qué es ET" entradilla="Llegar antes no es lo que cuenta." />
      <NavEuropeTour actual="/europe-tour/que-es-et" />
      <main>
        <section className="mx-auto flex flex-col gap-10 px-5 py-16 md:px-10 md:py-24">
          <p className="max-w-4xl text-2xl leading-snug font-medium md:text-[32px]">
            Conducir puede ser un mero trámite para algunos, pero no para los participantes de 6to6.
          </p>
          <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
            <div className="flex flex-col gap-1">
              <span className="titulo text-7xl text-verde-texto">+500</span>
              <span className="text-gris-oscuro">Sixters han tomado la salida del Europe Tour</span>
            </div>
            <div className="flex flex-col gap-4 text-lg text-gris-oscuro">
              <p>
                Todos ellos sentían la necesidad de disfrutar cada kilómetro, cada parada, cada ruta. Porque 6to6 Europe Tour es eso: un conjunto de
                momentos que siguen un libro de ruta donde llegar antes no es lo que cuenta.
              </p>
              <p>
                Decía Enzo Ferrari que él no conducía para ir de un punto A a un punto B, que disfrutaba sintiendo las reacciones del coche y formando
                parte de él. Esa es la filosofía del Europe Tour. Un deportivo se diseña para ser disfrutado en aventuras así, enfrentado a carreteras de
                montaña, circuito y autopista.
              </p>
              <p>Para quien sufre viendo su coche parado en el garaje, o de semáforo en semáforo, el Europe Tour es la mejor forma de conocerlo a fondo.</p>
            </div>
          </div>
        </section>
        <section className="grid gap-px bg-negro md:grid-cols-3">
          {PILARES.map((p) => (
            <div key={p.titulo} className="flex min-h-[320px] flex-col justify-end gap-3 rounded-[10px] bg-superficie-oscura p-8 text-blanco">
              <span className="titulo text-3xl">{p.titulo}</span>
              <span className="text-gris">{p.texto}</span>
            </div>
          ))}
        </section>
        <Bloque ante="LOS SIXTERS" titulo="Desde el primer momento, entre amigos" foto="FOTO · GRUPO EN LA DRIVER'S CEREMONY">
          <p className="text-lg text-gris-oscuro">
            Una semana al volante de tu coche y conviviendo con un grupo unido por el coche deportivo y todo lo que lo rodea. Da igual que vengas solo o
            acompañado, por primera vez o repitas.
          </p>
          <p className="text-lg text-gris-oscuro">Cuatro personas de la organización acompañan al grupo toda la semana, como un participante más.</p>
        </Bloque>
        <section className="bg-negro px-5 py-20 text-blanco md:px-10">
          <div className="mx-auto grid max-w-[1344px] gap-10 md:grid-cols-2">
            <div className="flex flex-col gap-5">
              <span className="text-xs font-bold tracking-[0.16em] text-verde">SIXTERS LEGEND</span>
              <h2 className="titulo text-4xl md:text-5xl">Seis tours en la maleta</h2>
              <p className="text-lg text-gris">
                Los ET Legend representan los valores del Europe Tour y de 6to6. En cada Driver&apos;s Ceremony se reconoce a quienes celebran su sexta
                edición con una chaqueta especial con los parches Legend.
              </p>
            </div>
            <dl className="grid grid-cols-2 content-end gap-8">
              <div>
                <dt className="titulo text-6xl">+30</dt>
                <dd className="text-gris">Sixters Legend</dd>
              </div>
              <div>
                <dt className="titulo text-6xl">13</dt>
                <dd className="text-gris">Europe Tours de Rafa García</dd>
              </div>
            </dl>
          </div>
        </section>
        <Bloque ante="ROOKIES" titulo="La primera vez" foto="FOTO · ROOKIES" invertir>
          <p className="text-lg text-gris-oscuro">
            Quien vive el Europe Tour por primera vez es Rookie, y forma parte de las dinámicas más divertidas del tour. Su mirada nos devuelve la aventura
            tal como se descubre, día a día.
          </p>
        </Bloque>
        <Bloque ante="LOS COCHES" titulo="Más de 80 coches en caravana" foto="FOTO · CARAVANA COMPLETA">
          <p className="text-lg text-gris-oscuro">
            El nivel sube en cada edición. Variedad de colores, marcas y modelos, y mucho ambiente de motor en un grupo donde lo más importante son las
            personas.
          </p>
          <div className="flex flex-col gap-3">
            <span className="text-sm font-bold">Novedades en la lista de ET26</span>
            <ul className="flex flex-wrap gap-2">
              {NOVEDADES.map((n) => (
                <li key={n} className="rounded-full border border-linea px-3 py-1 text-sm font-semibold">
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </Bloque>
        <section className="bg-negro px-5 py-20 text-blanco md:px-10 md:py-28">
          <div className="mx-auto flex max-w-[1344px] flex-col items-start gap-5">
            <span className="text-xs font-bold tracking-[0.16em] text-verde">PRÓXIMA EDICIÓN</span>
            <h2 className="titulo text-4xl md:text-6xl">Te esperan muchos kilómetros</h2>
            <div className="flex flex-wrap gap-3">
              <Link href="/eventos?tipo=tour" className="rounded-full bg-verde px-8 py-4 font-bold">
                Ver Europe Tour
              </Link>
              <Link href="/historia" className="rounded-full border border-white/70 px-8 py-4 font-bold">
                Nuestra historia
              </Link>
            </div>
          </div>
        </section>
        <VideosEuropeTour />
      </main>
    </Pagina>
  );
}
