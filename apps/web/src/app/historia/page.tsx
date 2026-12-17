import Link from "next/link";
import { CabeceraPagina, Cifras, Foto, NavSobre, Pagina } from "@/components/web/pagina";
import { CAPITULOS } from "./capitulos";
import { fotosHistoria, fotoWix, type FotosCapitulo } from "@/lib/historia";

export const metadata = { title: "Historia · SIX2SIX" };

const CIFRAS = [
  { valor: "20", label: "años desde 2006" },
  { valor: "15", label: "ediciones del Europe Tour" },
  { valor: "+500", label: "Sixters en la salida del ET" },
  { valor: "[N]", label: "países recorridos" },
];

// Tira de fotos de la galería del capítulo, con enlace al evento
function Tira({ f, oscuro = false }: { f: FotosCapitulo; oscuro?: boolean }) {
  if (!f.fotos.length) return null;
  return (
    <div className="flex flex-col gap-2.5">
      <div className="grid grid-cols-4 gap-2">
        {f.fotos.map((u) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={u} src={fotoWix(u, 400, 300)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-[6px] object-cover" />
        ))}
      </div>
      <Link href={f.href} className={`self-start text-sm font-bold ${oscuro ? "text-verde" : "text-verde-texto"}`}>
        Ver la galería de {f.evento} →
      </Link>
    </div>
  );
}

export default async function Historia() {
  const fotos = await fotosHistoria(CAPITULOS.map((c) => c.anio));
  return (
    <Pagina>
      <CabeceraPagina
        antetitulo="DESDE 2006"
        titulo={
          <>
            Historia de
            <br />
            una pasión
          </>
        }
        entradilla="6to6 Motor y el Europe Tour, kilómetro a kilómetro."
      />
      <NavSobre actual="/historia" />
      <main>
        <section className="mx-auto flex flex-col gap-14 px-5 py-16 md:px-10 md:py-24">
          <p className="max-w-4xl text-2xl leading-snug font-medium md:text-[32px]">
            Este año celebramos 20 años de 6to6 y 15 ediciones del Europe Tour. Dos décadas buscando un reto nuevo cada temporada para que los Sixters
            disfruten de la conducción como el primer día.
          </p>
          <Cifras cifras={CIFRAS} />
        </section>
        <ol className="flex flex-col">
          {CAPITULOS.map((c, i) =>
            c.destacado ? (
              <li key={c.anio} className="relative overflow-hidden bg-negro px-5 py-20 text-blanco md:px-10 md:py-28">
                {fotos[c.anio]?.portada ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fotoWix(fotos[c.anio].portada!, 1920, 1080)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,11,12,0.92)_0%,rgba(11,11,12,0.7)_50%,rgba(11,11,12,0.35)_100%)]" />
                  </>
                ) : null}
                <div className="relative mx-auto flex max-w-[1344px] flex-col gap-5">
                  <span className="titulo text-6xl text-verde md:text-8xl">{c.anio}</span>
                  <h2 className="titulo text-4xl md:text-5xl">{c.titulo}</h2>
                  <p className="max-w-3xl text-lg text-[#E4E6E8]">{c.texto}</p>
                  <ul className="flex flex-wrap gap-2">
                    {c.hitos.map((h) => (
                      <li key={h} className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold">
                        {h}
                      </li>
                    ))}
                  </ul>
                  {fotos[c.anio] ? (
                    <div className="mt-4 max-w-3xl">
                      <Tira f={fotos[c.anio]} oscuro />
                    </div>
                  ) : null}
                </div>
              </li>
            ) : (
              <li key={c.anio} className="mx-auto grid w-full items-center gap-8 px-5 py-14 md:grid-cols-2 md:px-10">
                <div className={`flex flex-col gap-2 ${i % 2 ? "md:order-2" : ""}`}>
                  {fotos[c.anio]?.portada ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={fotoWix(fotos[c.anio].portada!, 1200, 900)} alt={`${c.titulo} · ${c.anio}`} loading="lazy" className="aspect-[4/3] w-full rounded-[10px] object-cover" />
                  ) : (
                    <Foto etiqueta={`FOTO ${c.anio}`} className="aspect-[4/3]" />
                  )}
                  {fotos[c.anio] ? <Tira f={fotos[c.anio]} /> : null}
                </div>
                <div className="flex flex-col gap-4">
                  <span className="titulo text-5xl text-verde-texto">{c.anio}</span>
                  <h2 className="titulo text-3xl md:text-4xl">{c.titulo}</h2>
                  <p className="text-lg text-gris-oscuro">{c.texto}</p>
                  <ul className="flex flex-wrap gap-2">
                    {c.hitos.map((h) => (
                      <li key={h} className="rounded-full border border-linea px-3 py-1 text-xs font-semibold">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ),
          )}
        </ol>
        <section className="bg-negro px-5 py-20 text-blanco md:px-10 md:py-28">
          <div className="mx-auto flex max-w-[1344px] flex-col items-start gap-5">
            <span className="text-xs font-bold tracking-[0.16em] text-verde">PRÓXIMO CAPÍTULO</span>
            <h2 className="titulo text-4xl md:text-6xl">La historia continúa…</h2>
            <p className="max-w-xl text-lg text-gris">El próximo Europe Tour ya tiene recorrido. Descubre adónde vamos este año.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/eventos?tipo=tour" className="rounded-full bg-verde px-8 py-4 font-bold">
                Ver Europe Tour
              </Link>
              <Link href="/membership" className="rounded-full border border-white/70 px-8 py-4 font-bold">
                Hazte miembro
              </Link>
            </div>
          </div>
        </section>
      </main>
    </Pagina>
  );
}
