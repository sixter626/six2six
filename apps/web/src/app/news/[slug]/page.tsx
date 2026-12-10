import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { TarjetaNews } from "@/components/web/tarjeta-news";
import { CATEGORIAS, postPorSlug, postsWeb } from "@/lib/contenido";
import { eventosWeb } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";

// Texto sencillo: párrafos, "## " para subtítulos y "> " para citas.
function Cuerpo({ texto }: { texto: string }) {
  const bloques: ReactNode[] = texto.split(/\n{2,}/).map((b, i) => {
    const t = b.trim();
    const img = t.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (img)
      return (
        <figure key={i} className="my-2 flex flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img[2]} alt={img[1]} className="w-full" />
          {img[1] && <figcaption className="text-sm text-gris-oscuro">{img[1]}</figcaption>}
        </figure>
      );
    if (t.startsWith("@video ")) {
      const url = t.slice(7).trim();
      const yt = url.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
      return yt ? (
        <iframe key={i} className="aspect-video w-full" src={`https://www.youtube.com/embed/${yt[1]}`} title="Vídeo" allowFullScreen />
      ) : (
        <a key={i} href={url} className="font-bold underline">
          Ver vídeo
        </a>
      );
    }
    if (t.startsWith("## ")) return <h2 key={i} className="titulo mt-6 text-2xl md:text-3xl">{t.slice(3)}</h2>;
    if (t.startsWith("> "))
      return (
        <blockquote key={i} className="my-4 border-l-0 text-2xl leading-snug font-semibold md:text-3xl">
          “{t.slice(2).replace(/^“|”$/g, "")}”
        </blockquote>
      );
    return (
      <p key={i} className="text-lg leading-relaxed whitespace-pre-line text-[#3A3D42]">
        {t}
      </p>
    );
  });
  return <div className="flex flex-col gap-5">{bloques}</div>;
}

async function Articulo({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, todos, { proximos, pasados }] = await Promise.all([postPorSlug(slug), postsWeb(), eventosWeb()]);
  if (!p) notFound();
  const evento = [...proximos, ...pasados].find((e) => e.id === p.evento_id);
  const mas = todos.filter((x) => x.id !== p.id).slice(0, 4);

  return (
    <>
      <article className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-12 md:py-16">
        <nav className="text-sm font-semibold text-gris-oscuro">
          <Link href="/news" className="hover:underline">
            Sixter News
          </Link>{" "}
          / {CATEGORIAS[p.categoria]}
        </nav>
        <h1 className="titulo text-4xl md:text-6xl">{p.titulo}</h1>
        {p.extracto && <p className="text-xl text-gris-oscuro">{p.extracto}</p>}
        <p className="text-sm text-gris-oscuro">
          {p.autor_nombre ?? "SIX2SIX"} · {fechaEvento(p.publicado_en)}
          {p.lectura_min ? ` · ${p.lectura_min} min de lectura` : ""}
        </p>
        <div className="aspect-[3/4] w-full overflow-hidden rounded-[10px] bg-superficie md:aspect-[4/3]">
          {p.portada_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.portada_url} alt="" className="h-full w-full object-cover" />
          )}
        </div>
        {p.contenido && <Cuerpo texto={p.contenido} />}
        {evento && (
          <aside className="flex flex-col gap-3 bg-negro p-8 text-blanco">
            <span className="text-xs font-bold tracking-[0.16em] text-verde">{proximos.includes(evento) ? "PRÓXIMA EDICIÓN" : "EL EVENTO"}</span>
            <span className="titulo text-3xl">{evento.titulo}</span>
            <span className="text-gris">{fechaEvento(evento.fecha_inicio, evento.fecha_fin)}</span>
            <Link href={`/eventos/${evento.slug}`} className="self-start rounded-full bg-verde px-6 py-3 font-bold">
              Ver evento
            </Link>
          </aside>
        )}
      </article>
      {mas.length > 0 && (
        <section className="mx-auto flex max-w-[1440px] flex-col gap-6 border-t border-linea px-5 py-16 md:px-12">
          <div className="flex items-baseline justify-between">
            <h2 className="titulo text-3xl">Más Sixter News</h2>
            <Link href="/news" className="font-bold text-verde-texto">
              Todas las noticias
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {mas.map((x) => (
              <TarjetaNews key={x.id} p={x} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function PaginaArticulo({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <Cabecera solida />
      <main>
        <Suspense fallback={<div className="min-h-screen" />}>
          <Articulo params={params} />
        </Suspense>
      </main>
      <Pie />
    </>
  );
}
