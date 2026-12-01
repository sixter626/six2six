import Link from "next/link";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { TarjetaNews } from "@/components/web/tarjeta-news";
import { CATEGORIAS, postsWeb } from "@/lib/contenido";
import { fechaEvento } from "@/lib/fechas";
import { FiltroNews } from "./filtro";

export const metadata = { title: "Sixter News · SIX2SIX" };

export default async function News() {
  const posts = await postsWeb();
  const [destacado, ...resto] = posts;
  return (
    <div className="bg-negro text-blanco">
      <Cabecera solida />
      <main className="mx-auto flex max-w-[1440px] flex-col gap-16 px-5 pb-24 pt-10 md:px-12 md:pt-16">
        <h1 className="titulo text-5xl md:text-[88px]">Sixter News</h1>
        {destacado && (
          <Link href={`/news/${destacado.slug}`} className="group grid items-end gap-8 md:grid-cols-2">
            <span className="block aspect-[4/3] overflow-hidden bg-superficie-oscura">
              {destacado.portada_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={destacado.portada_url} alt="" className="h-full w-full object-cover" />
              )}
            </span>
            <span className="flex flex-col gap-4">
              <span className="text-xs font-bold tracking-[0.14em] text-gris">
                <span className="text-verde">{CATEGORIAS[destacado.categoria]?.toUpperCase()}</span> · {fechaEvento(destacado.publicado_en)}
              </span>
              <span className="titulo text-4xl group-hover:underline md:text-5xl">{destacado.titulo}</span>
              {destacado.extracto && <span className="text-lg text-gris">{destacado.extracto}</span>}
            </span>
          </Link>
        )}
        {resto.length > 0 && (
          <FiltroNews
            categorias={Object.entries(CATEGORIAS)}
            tarjetas={resto.map((p) => ({ cat: p.categoria, nodo: <TarjetaNews key={p.id} p={p} oscuro /> }))}
          />
        )}
        {posts.length === 0 && <p className="text-gris">Todavía no hay noticias publicadas.</p>}
      </main>
      <Pie />
    </div>
  );
}
