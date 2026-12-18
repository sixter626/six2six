import Link from "next/link";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { AltaInsider } from "@/components/web/alta-insider";
import { ajustesHome } from "@/lib/home";

// Membership (Hazte miembro). Diseño del canvas "HazteMiembro" (modo oscuro) con los textos actuales:
// «Únete a la comunidad» con sus ventajas, los dos pasos (miembro → app), botones de las tiendas
// y el alta como Sixter Insider.
export const metadata = { title: "Membership · SIX2SIX" };

const VIDEO_HERO = "https://video.wixstatic.com/video/c59172_7f215701cd2540618589b58264f959f3/480p/mp4/file.mp4";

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

const CRITERIOS = [
  { n: "01", t: "Un deportivo de altas prestaciones", d: "[CRITERIO A DEFINIR]" },
  { n: "02", t: "Una presentación", d: "Que un Sixter te presente suma." },
  { n: "03", t: "Afinidad con la comunidad", d: "Conducción responsable y buen ambiente." },
  { n: "04", t: "Membership Anual", d: "Se activa en la app tras la aprobación." },
];

const KICKER = "text-xs font-semibold tracking-[0.24em] text-gris";
const H2 = "titulo m-0 text-[30px] leading-none md:text-[40px]";
const SECCION = "px-5 pt-[72px] md:px-10 md:pt-[120px]";

const Flecha = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const Check = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-[3px] shrink-0">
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

export default async function Membership() {
  const { app } = await ajustesHome();
  const ios = app?.ios || "#app";
  const android = app?.android || "#app";

  return (
    <div className="bg-negro text-blanco">
      {/* HERO */}
      <section className="relative flex min-h-[680px] items-end bg-[#141517] md:min-h-[820px]">
        <video src={VIDEO_HERO} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0.35)_0%,rgba(11,11,12,0.95)_100%)]" />
        <Cabecera />
        <div className="relative flex w-full flex-wrap items-end justify-between gap-12 px-5 pt-[140px] pb-14 md:px-10 md:pt-[200px] md:pb-[88px]">
          <div className="flex max-w-[720px] flex-col gap-[22px]">
            <span className={KICKER}>MEMBERSHIP · DESDE 2006</span>
            <h1 className="titulo m-0 text-[50px] leading-[0.86] tracking-[-0.01em] md:text-[112px]">Sixters</h1>
            <p className="m-0 max-w-[560px] text-lg leading-normal font-light text-[#D7DADD] md:text-[22px]">
              La comunidad nº1 de propietarios y aficionados a los supercars de habla hispana.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3.5 sm:w-auto sm:min-w-[300px]">
            <Link href="/admision" className="flex h-14 items-center justify-between gap-6 rounded-full bg-blanco px-7 text-[15px] font-semibold text-negro">
              Solicitar admisión
              <Flecha />
            </Link>
            <a href="#app" className="flex h-14 items-center justify-between gap-6 rounded-full border border-white/40 px-7 text-[15px] font-semibold">
              He recibido mi invitación
              <Flecha />
            </a>
          </div>
        </div>
      </section>

      {/* ÚNETE A LA COMUNIDAD: propuesta de valor y ventajas */}
      <section className={`${SECCION} flex flex-wrap gap-14`}>
        <div className="flex flex-[1_1_320px] flex-col gap-4">
          <span className={KICKER}>COMUNIDAD SIX2SIX</span>
          <h2 className={H2}>Únete a la comunidad</h2>
          <p className="m-0 max-w-[640px] text-xl leading-[1.45] font-medium text-blanco md:text-[26px]">
            Para garantizar el ambiente familiar en la comunidad Sixter requerimos a todos los participantes hacerse Miembro para poder inscribirse en los eventos. Con el
            Membership Anual entras en el calendario completo, la app y todas las ventajas de formar parte de la comunidad.
          </p>
        </div>
        <ul className="m-0 grid flex-[2_1_640px] list-none grid-cols-1 gap-x-12 p-0 sm:grid-cols-2">
          {VENTAJAS.map((v) => (
            <li key={v} className="flex items-start gap-3 border-t border-white/[0.14] py-[22px] text-[17px] font-semibold md:py-[26px] md:text-[19px]">
              <Check />
              {v}
            </li>
          ))}
        </ul>
      </section>

      {/* CÓMO SE ENTRA: dos pasos y la app */}
      <section id="app" className={`${SECCION} scroll-mt-6`}>
        <div className="flex flex-wrap items-center gap-10 rounded-[10px] bg-[#141517] p-6 md:gap-16 md:p-16">
          {/* Dos pantallas de la app */}
          <div className="mx-auto flex shrink-0 items-end gap-4 md:mx-0 md:gap-6">
            {["APP · CARNET DE MIEMBRO", "APP · EVENTOS E INSCRIPCIONES"].map((t, i) => (
              <div
                key={t}
                className={`flex h-[290px] w-[136px] items-center justify-center rounded-[18px] sm:h-[380px] sm:w-[180px] md:rounded-[22px] border-8 border-[#2A2C2F] bg-negro md:h-[560px] md:w-[280px] ${i ? "md:mb-12" : ""}`}
              >
                <span className="p-5 text-center text-xs text-[#6B7075]">[{t}]</span>
              </div>
            ))}
          </div>
          <div className="flex flex-[1_1_440px] flex-col gap-5">
            <span className={KICKER}>LA APP DE MIEMBROS</span>
            <h2 className={H2}>Todo, en privado</h2>
            <p className="m-0 max-w-[560px] text-lg leading-[1.65] font-light text-[#D7DADD]">
              Membership Anual, reservas, documentación, facturas y avisos: todo pasa por la app.
            </p>
            <ol className="m-0 mt-2 flex list-none flex-col p-0">
              <li className="flex gap-4 border-t border-white/[0.14] py-6">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-verde text-[15px] font-extrabold">1</span>
                <div className="flex flex-col gap-2.5">
                  <span className="text-lg font-bold">Hazte miembro</span>
                  <span className="text-[15px] leading-normal font-light text-[#B4B8BC]">Solicita tu plaza. Cuando se apruebe, activas tu Membership Anual.</span>
                  <Link href="/admision" className="mt-1 flex h-12 items-center gap-3 self-start rounded-full bg-verde px-6 text-[15px] font-semibold">
                    Solicitar admisión
                    <Flecha />
                  </Link>
                </div>
              </li>
              <li className="flex gap-4 border-t border-white/[0.14] pt-6">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-verde text-[15px] font-extrabold">2</span>
                <div className="flex flex-col gap-2.5">
                  <span className="text-lg font-bold">Entra en la app</span>
                  <span className="text-[15px] leading-normal font-light text-[#B4B8BC]">
                    Descárgala y accede con el email de tu invitación: eventos, inscripciones y tu carnet.
                  </span>
                  <div className="mt-1">
                    <Tiendas ios={ios} android={android} />
                  </div>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* ADMISIÓN */}
      <section className={`${SECCION} flex flex-wrap gap-14`}>
        <div className="flex flex-[1_1_320px] flex-col gap-4">
          <span className={KICKER}>ADMISIÓN</span>
          <h2 className={H2}>Qué valoramos</h2>
          <p className="m-0 text-base leading-[1.6] font-light text-[#B4B8BC]">Las plazas son limitadas. Cuidamos quién entra.</p>
        </div>
        <ol className="m-0 flex-[2_1_640px] list-none p-0">
          {CRITERIOS.map((c) => (
            <li key={c.n} className="flex gap-8 border-t border-white/[0.14] py-7">
              <span className="w-10 shrink-0 font-medium text-[15px] text-[#6B7075]">{c.n}</span>
              <span className="flex flex-col gap-2">
                <span className="text-[19px] font-semibold">{c.t}</span>
                <span className="text-[15px] leading-[1.6] font-light text-[#B4B8BC]">{c.d}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* SIXTER INSIDER */}
      <section id="insider" className={`${SECCION} scroll-mt-6`}>
        <AltaInsider />
      </section>

      {/* CIERRE: SOLICITAR ADMISIÓN */}
      <section className="px-5 py-[72px] md:px-10 md:py-[120px]">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div className="flex max-w-[680px] flex-col gap-4">
            <span className={KICKER}>SOLICITUD DE ADMISIÓN</span>
            <h2 className="titulo m-0 text-[40px] leading-[0.95] md:text-[56px]">Preséntate</h2>
            <p className="m-0 text-lg leading-[1.6] font-light text-[#B4B8BC]">Cuéntanos quién eres y qué conduces.</p>
          </div>
          <Link href="/admision" className="flex h-14 items-center gap-6 rounded-full bg-blanco px-7 text-[15px] font-semibold text-negro">
            Solicitar admisión
            <Flecha />
          </Link>
        </div>
      </section>

      <Pie />
    </div>
  );
}
