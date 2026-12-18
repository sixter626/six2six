import Link from "next/link";
import { CabeceraPagina, Foto, Pagina } from "@/components/web/pagina";
import { ajustesHome } from "@/lib/home";

export const metadata = { title: "Membership · SIX2SIX" };

// Las ventajas del Membership Anual (las mismas que en «Únete a la comunidad» de la Home)
const VENTAJAS = [
  "Acceso prioritario a Rutas y Tours",
  "App con carnet digital",
  "Descuento en Productos",
  "Ventajas en Partners y Colaboradores",
  "Garage con tus coches",
  "Reserva rápida de eventos",
  "Ventas privadas en productos y coches",
];

const Check = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 shrink-0">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

function Tiendas({ ios, android }: { ios: string; android: string }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      <a href={ios} target="_blank" rel="noopener" aria-label="Descárgala en App Store" className="block leading-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/tiendas/app-store.png" alt="Descárgala en App Store" className="block h-12 w-auto" />
      </a>
      <a href={android} target="_blank" rel="noopener" aria-label="Disponible en Google Play" className="block leading-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/tiendas/google-play.png" alt="Disponible en Google Play" className="block h-12 w-auto" />
      </a>
    </div>
  );
}

const CRITERIOS = [
  { n: "01", t: "Un deportivo de altas prestaciones", d: "[CRITERIO A DEFINIR]" },
  { n: "02", t: "Una presentación", d: "Que un Sixter te presente suma." },
  { n: "03", t: "Afinidad con la comunidad", d: "Conducción responsable y buen ambiente." },
  { n: "04", t: "Membership Anual", d: "Se activa en la app tras la aprobación." },
];

export default async function Membership() {
  const { app } = await ajustesHome();
  const ios = app?.ios || "/membership#app";
  const android = app?.android || "/membership#app";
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
        {/* Únete a la comunidad: propuesta de valor, ventajas y los dos pasos (miembro → app) */}
        <section className="px-5 py-16 md:px-10 md:py-24">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20">
            <div className="flex flex-col gap-6">
              <span className="text-xs font-bold tracking-[0.16em] text-verde-texto">COMUNIDAD SIX2SIX</span>
              <h2 className="titulo text-4xl leading-[0.95] md:text-6xl">Únete a la comunidad</h2>
              <p className="max-w-2xl text-lg leading-relaxed text-gris-oscuro md:text-xl">
                Para garantizar el ambiente familiar en la comunidad Sixter requerimos a todos los participantes hacerse Miembro para poder inscribirse en los eventos. Con el
                Membership Anual entras en el calendario completo, la app y todas las ventajas de formar parte de la comunidad.
              </p>
              <ul className="mt-2 grid gap-x-8 gap-y-4 border-t border-linea pt-6 sm:grid-cols-2">
                {VENTAJAS.map((v) => (
                  <li key={v} className="flex items-start gap-2.5 text-base font-medium">
                    <Check />
                    {v}
                  </li>
                ))}
              </ul>
            </div>
            <ol className="flex flex-col rounded-[10px] bg-superficie p-6 md:p-10">
              <li className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-verde text-[15px] font-extrabold text-blanco">1</span>
                  <span className="mt-2 min-h-6 w-0.5 flex-1 bg-linea" />
                </div>
                <div className="flex flex-col gap-2.5 pb-8">
                  <span className="text-lg font-extrabold">Hazte miembro</span>
                  <span className="text-[15px] leading-normal text-gris-oscuro">Solicita tu plaza. Cuando se apruebe, activas tu Membership Anual.</span>
                  <Link href="/admision" className="mt-1 flex h-12 items-center self-start rounded-full bg-verde px-6 text-[15px] font-bold text-blanco">
                    Solicitar admisión
                  </Link>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-verde text-[15px] font-extrabold text-blanco">2</span>
                <div className="flex flex-col gap-2.5">
                  <span className="text-lg font-extrabold">Entra en la app</span>
                  <span className="text-[15px] leading-normal text-gris-oscuro">
                    Descárgala y accede con el email de tu invitación: eventos, inscripciones y tu carnet.
                  </span>
                  <div className="mt-1">
                    <Tiendas ios={ios} android={android} />
                  </div>
                </div>
              </li>
            </ol>
          </div>
        </section>
        <section id="app" className="bg-negro px-5 py-20 text-blanco md:px-10">
          <div className="mx-auto grid max-w-[1344px] items-center gap-10 md:grid-cols-2">
            <div className="flex flex-col gap-5">
              <span className="text-xs font-bold tracking-[0.16em] text-verde">LA APP DE MIEMBROS</span>
              <h2 className="titulo text-4xl md:text-5xl">Todo, en privado</h2>
              <p className="text-lg text-gris">Membership Anual, reservas, documentación, facturas y avisos: todo pasa por la app.</p>
              <p className="font-semibold">¿Tienes invitación? Entra con ese mismo email.</p>
              <Tiendas ios={ios} android={android} />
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
