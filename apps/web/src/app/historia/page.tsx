import Link from "next/link";
import {
  CabeceraPagina,
  Cifras,
  Foto,
  NavSobre,
  Pagina,
} from "@/components/web/pagina";
import { CAPITULOS } from "./capitulos";

export const metadata = { title: "Historia · SIX2SIX" };

const CIFRAS = [
  { valor: "20", label: "años desde 2006" },
  { valor: "15", label: "ediciones del Europe Tour" },
  { valor: "+500", label: "Sixters en la salida del ET" },
  { valor: "[N]", label: "países recorridos" },
];

// Fotos de la web anterior (6to6motor.com/historia-de-6to6), pedidas a Wix al tamaño en que se muestran
function fotoWix(url: string, ancho: number, alto: number) {
  const id = url.split("/media/")[1];
  return id
    ? `${url}/v1/fill/w_${ancho},h_${alto},al_c,q_80,enc_auto/${id}`
    : url;
}

export default function Historia() {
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
            Este año celebramos 20 años de 6to6 y 15 ediciones del Europe Tour.
            Dos décadas buscando un reto nuevo cada temporada para que los
            Sixters disfruten de la conducción como el primer día.
          </p>
          <Cifras cifras={CIFRAS} />
        </section>
        <ol className="flex flex-col">
          {CAPITULOS.map((c, i) =>
            c.destacado ? (
              <li key={c.anio} className="px-5 py-6 md:px-10 md:py-8">
                <div className="relative flex min-h-[620px] items-end overflow-hidden rounded-[10px] bg-negro px-6 py-14 text-blanco md:min-h-[820px] md:px-14 md:py-20">
                  {c.foto ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fotoWix(c.foto, 1920, 1080)}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,11,12,0.92)_0%,rgba(11,11,12,0.7)_50%,rgba(11,11,12,0.35)_100%)]" />
                    </>
                  ) : null}
                  <div className="relative flex w-full flex-col gap-5">
                    <span className="titulo text-6xl text-verde md:text-8xl">
                      {c.anio}
                    </span>
                    <h2 className="titulo text-4xl md:text-5xl">{c.titulo}</h2>
                    <p className="max-w-3xl text-lg text-[#E4E6E8]">
                      {c.texto}
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {c.hitos.map((h) => (
                        <li
                          key={h}
                          className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold"
                        >
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            ) : (
              <li
                key={c.anio}
                className="mx-auto grid w-full items-center gap-8 px-5 py-14 md:grid-cols-2 md:px-10"
              >
                {c.foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={fotoWix(c.foto, 1200, 900)}
                    alt={`${c.titulo} · ${c.anio}`}
                    loading="lazy"
                    className={`aspect-[4/3] w-full rounded-[10px] object-cover ${i % 2 ? "md:order-2" : ""}`}
                  />
                ) : (
                  <Foto
                    etiqueta={`FOTO ${c.anio}`}
                    className={`aspect-[4/3] ${i % 2 ? "md:order-2" : ""}`}
                  />
                )}
                <div className="flex flex-col gap-4">
                  <span className="titulo text-5xl text-verde-texto">
                    {c.anio}
                  </span>
                  <h2 className="titulo text-3xl md:text-4xl">{c.titulo}</h2>
                  <p className="text-lg text-gris-oscuro">{c.texto}</p>
                  <ul className="flex flex-wrap gap-2">
                    {c.hitos.map((h) => (
                      <li
                        key={h}
                        className="rounded-full border border-linea px-3 py-1 text-xs font-semibold"
                      >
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
            <span className="text-xs font-bold tracking-[0.16em] text-verde">
              PRÓXIMO CAPÍTULO
            </span>
            <h2 className="titulo text-4xl md:text-6xl">
              La historia continúa…
            </h2>
            <p className="max-w-xl text-lg text-gris">
              El próximo Europe Tour ya tiene recorrido. Descubre adónde vamos
              este año.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/eventos?tipo=tour"
                className="rounded-full bg-verde px-8 py-4 font-bold"
              >
                Ver Europe Tour
              </Link>
              <Link
                href="/membership"
                className="rounded-full border border-white/70 px-8 py-4 font-bold"
              >
                Hazte miembro
              </Link>
            </div>
          </div>
        </section>
      </main>
    </Pagina>
  );
}
