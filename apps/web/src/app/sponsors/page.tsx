import Link from "next/link";
import { CabeceraPagina, NavSobre, Pagina } from "@/components/web/pagina";
import { sponsorsWeb, type Sponsor } from "@/lib/contenido";

export const metadata = { title: "Sponsors y Partners · SIX2SIX" };

function Logo({ s, grande = false }: { s: Sponsor; grande?: boolean }) {
  return s.logo_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={s.logo_url} alt={s.nombre} className={`${grande ? "max-h-24" : "max-h-14"} w-auto object-contain`} />
  ) : (
    <span className={`titulo ${grande ? "text-4xl md:text-5xl" : "text-2xl"}`}>{s.nombre}</span>
  );
}

function Tarjeta({ s }: { s: Sponsor }) {
  return (
    <div className="flex flex-col gap-4 rounded-[10px] border border-linea p-8">
      <div className="flex h-20 items-center">
        <Logo s={s} />
      </div>
      <span className="font-bold">{s.nombre}</span>
      {s.texto && <p className="text-gris-oscuro">{s.texto}</p>}
      {s.web_url && (
        <a href={s.web_url} target="_blank" rel="noopener" className="mt-auto font-bold text-verde-texto">
          Visitar web
        </a>
      )}
    </div>
  );
}

export default async function Sponsors() {
  const todos = await sponsorsWeb();
  const main = todos.filter((s) => s.nivel === "main");
  const premium = todos.filter((s) => s.nivel === "premium");
  const partners = todos.filter((s) => s.nivel === "partner");
  const colaboradores = todos.filter((s) => s.nivel === "colaborador");

  return (
    <Pagina>
      <CabeceraPagina antetitulo="SPONSORS Y PARTNERS" titulo="Las mejores marcas" entradilla="Las marcas que comparten carretera con los Sixters." />
      <NavSobre actual="/sponsors" />
      <main className="mx-auto flex max-w-[1440px] flex-col gap-20 px-5 py-16 md:px-12 md:py-24">
        {main.map((s) => (
          <section key={s.id} className="grid items-center gap-10 bg-negro p-10 text-blanco md:grid-cols-2 md:p-16">
            <div className="flex min-h-40 items-center justify-center">
              <Logo s={s} grande />
            </div>
            <div className="flex flex-col gap-4">
              <span className="text-xs font-bold tracking-[0.16em] text-verde">MAIN SPONSOR</span>
              <h2 className="titulo text-4xl">{s.nombre}</h2>
              {s.texto && <p className="text-lg text-gris">{s.texto}</p>}
              {s.web_url && (
                <a href={s.web_url} target="_blank" rel="noopener" className="self-start rounded-full bg-verde px-6 py-3 font-bold">
                  Visitar web
                </a>
              )}
            </div>
          </section>
        ))}
        {premium.length > 0 && (
          <section className="flex flex-col gap-6">
            <h2 className="titulo text-3xl">Premium Partners</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {premium.map((s) => (
                <Tarjeta key={s.id} s={s} />
              ))}
            </div>
          </section>
        )}
        {partners.length > 0 && (
          <section className="flex flex-col gap-6">
            <h2 className="titulo text-3xl">Partners</h2>
            <div className="grid gap-4 md:grid-cols-4">
              {partners.map((s) => (
                <Tarjeta key={s.id} s={s} />
              ))}
            </div>
          </section>
        )}
        {colaboradores.length > 0 && (
          <section className="flex flex-col gap-6">
            <h2 className="titulo text-3xl">Colaboradores</h2>
            <div className="grid grid-cols-2 gap-px bg-linea md:grid-cols-6">
              {colaboradores.map((s) => (
                <div key={s.id} className="flex h-28 items-center justify-center bg-blanco p-4">
                  <Logo s={s} />
                </div>
              ))}
            </div>
          </section>
        )}
        <section className="flex flex-col items-start gap-4 border-t border-linea pt-14">
          <h2 className="titulo text-4xl">¿Quieres acompañarnos?</h2>
          <p className="max-w-xl text-lg text-gris-oscuro">Una comunidad de propietarios de supercars que recorre Europa cada año.</p>
          <Link href="/contacto?asunto=sponsors" className="rounded-full bg-negro px-8 py-4 font-bold text-blanco">
            Hablemos
          </Link>
        </section>
      </main>
    </Pagina>
  );
}
