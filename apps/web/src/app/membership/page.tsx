import Link from "next/link";
import { CabeceraPagina, Foto, Pagina } from "@/components/web/pagina";

export const metadata = { title: "Membership · SIX2SIX" };

const PRIVILEGIOS = [
  { t: "La app de miembros", d: "Carnet, reservas y contacto con el equipo." },
  { t: "Plaza asegurada", d: "En rutas y tours." },
  { t: "Prioridad en ET y Collection", d: "Reserva antes que nadie." },
  { t: "Condiciones preferentes", d: "Concesionarios, talleres y tiendas." },
  { t: "Eventos de partners", d: "Invitaciones reservadas." },
  { t: "Tracking en ruta", d: "La caravana, en directo." },
  { t: "Shop", d: "Precio especial en la colección oficial." },
];
const CRITERIOS = [
  { n: "01", t: "Un deportivo de altas prestaciones", d: "[CRITERIO A DEFINIR]" },
  { n: "02", t: "Una presentación", d: "Que un Sixter te presente suma." },
  { n: "03", t: "Afinidad con la comunidad", d: "Conducción responsable y buen ambiente." },
  { n: "04", t: "Membership Anual", d: "Se activa en la app tras la aprobación." },
];

export default function Membership() {
  return (
    <Pagina>
      <CabeceraPagina
        antetitulo="MEMBERSHIP · DESDE 2006"
        titulo="Sixters"
        entradilla="La comunidad nº1 de propietarios y aficionados a los supercars de habla hispana."
        // Vídeo del hero de la Home de la web anterior (Wix)
        video="https://video.wixstatic.com/video/c59172_7f215701cd2540618589b58264f959f3/480p/mp4/file.mp4"
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/admision" className="rounded-full bg-verde px-8 py-4 font-bold">
            Solicitar admisión
          </Link>
          <Link href="#app" className="rounded-full border border-white/70 px-8 py-4 font-bold">
            He recibido mi invitación
          </Link>
        </div>
      </CabeceraPagina>
      <main>
        <section className="mx-auto flex flex-col gap-4 px-5 py-16 md:px-10 md:py-24">
          <p className="max-w-4xl text-2xl leading-snug font-medium md:text-[32px]">
            SIX2SIX no es un club al que uno se apunta. Es una comunidad que lleva veinte años compartiendo carretera por Europa.
          </p>
          <p className="text-lg text-gris-oscuro">Para cuidar el ambiente familiar, cada solicitud se estudia en persona.</p>
        </section>
        <section className="mx-auto flex flex-col gap-8 px-5 pb-20 md:px-10">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">PRIVILEGIOS</span>
            <h2 className="titulo text-4xl md:text-5xl">Ser Sixter</h2>
          </div>
          <ul className="grid gap-px bg-linea sm:grid-cols-2 lg:grid-cols-4">
            {PRIVILEGIOS.map((p) => (
              <li key={p.t} className="flex flex-col gap-2 bg-blanco p-6">
                <span className="text-lg font-bold">{p.t}</span>
                <span className="text-gris-oscuro">{p.d}</span>
              </li>
            ))}
          </ul>
        </section>
        <section id="app" className="bg-negro px-5 py-20 text-blanco md:px-10">
          <div className="mx-auto grid max-w-[1344px] items-center gap-10 md:grid-cols-2">
            <div className="flex flex-col gap-5">
              <span className="text-xs font-bold tracking-[0.16em] text-verde">LA APP DE MIEMBROS</span>
              <h2 className="titulo text-4xl md:text-5xl">Todo, en privado</h2>
              <p className="text-lg text-gris">Membership Anual, reservas, documentación, facturas y avisos: todo pasa por la app.</p>
              <p className="font-semibold">¿Tienes invitación? Entra con ese mismo email.</p>
              <div className="flex flex-wrap gap-3">
                <span className="rounded-full border border-white/40 px-6 py-3 font-bold text-gris">App Store · próximamente</span>
                <span className="rounded-full border border-white/40 px-6 py-3 font-bold text-gris">Google Play · próximamente</span>
              </div>
            </div>
            <Foto etiqueta="APP · CARNET DE MIEMBRO" className="aspect-[4/3]" />
          </div>
        </section>
        <section className="mx-auto flex flex-col gap-8 px-5 py-20 md:px-10">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">ADMISIÓN</span>
            <h2 className="titulo text-4xl md:text-5xl">Qué valoramos</h2>
            <p className="text-lg text-gris-oscuro">Las plazas son limitadas. Cuidamos quién entra.</p>
          </div>
          <ol className="grid gap-6 md:grid-cols-4">
            {CRITERIOS.map((c) => (
              <li key={c.n} className="flex flex-col gap-2 border-t-2 border-negro pt-4">
                <span className="titulo text-3xl text-verde-texto">{c.n}</span>
                <span className="text-lg font-bold">{c.t}</span>
                <span className="text-gris-oscuro">{c.d}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="px-5 pb-20 md:px-10">
          <div className="flex flex-col items-start gap-4 rounded-[10px] bg-superficie p-10">
            <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">SIXTER INSIDER</span>
            <p className="max-w-2xl text-lg">Para seguir la comunidad de cerca: actualidad por email, canales de difusión y ventas privadas de la Shop.</p>
            <Link href="/contacto?asunto=insider" className="rounded-full border border-negro px-6 py-3 font-bold">
              Unirme como Sixter Insider
            </Link>
          </div>
        </section>
        <section className="bg-negro px-5 py-20 text-blanco md:px-10 md:py-28">
          <div className="mx-auto flex max-w-[1344px] flex-col items-start gap-5">
            <span className="text-xs font-bold tracking-[0.16em] text-verde">SOLICITUD DE ADMISIÓN</span>
            <h2 className="titulo text-4xl md:text-6xl">Preséntate</h2>
            <p className="text-lg text-gris">Cuéntanos quién eres y qué conduces.</p>
            <Link href="/admision" className="rounded-full bg-verde px-8 py-4 font-bold">
              Solicitar admisión
            </Link>
          </div>
        </section>
      </main>
    </Pagina>
  );
}
