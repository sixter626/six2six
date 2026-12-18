import { Suspense } from "react";
import Link from "next/link";
import { exigirMiembro } from "@/lib/app";
import { CATEGORIAS, type Post } from "@/lib/contenido";
import { fechaEvento } from "@/lib/fechas";
import { TarjetaNews } from "@/components/web/tarjeta-news";
import { PANTALLA } from "@/components/app/estilos";

export const metadata = { title: "Sixter News · SIX2SIX" };

type Busqueda = Promise<{ cat?: string; n?: string }>;

// Mismos artículos que la web, más los exclusivos para Miembros (los filtra la regla RLS de posts).
async function News({ searchParams }: { searchParams: Busqueda }) {
  const { cat = "", n } = await searchParams;
  const { supabase } = await exigirMiembro();
  const { data } = await supabase
    .from("posts")
    .select("id, slug, titulo, extracto, portada_url, video_url, categoria, exclusivo, publicado_en, autor_nombre, lectura_min, evento_id")
    .not("publicado_en", "is", null)
    .order("publicado_en", { ascending: false });
  const todos = (data ?? []) as Post[];
  const destacado = cat ? null : todos[0];
  const lista = (cat ? todos.filter((p) => p.categoria === cat) : todos.slice(1));
  const cuantos = Math.max(12, Number(n) || 12);
  const cats = Object.entries(CATEGORIAS).filter(([k]) => todos.some((p) => p.categoria === k));

  return (
    <>
      {destacado && (
        <Link href={`/app/news/${destacado.slug}`} className="relative flex min-h-[440px] flex-col justify-end overflow-hidden bg-[#1F2124]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {destacado.portada_url && <img src={destacado.portada_url} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <span className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-negro" />
          <span className="relative flex flex-col gap-3 px-5 pb-6">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#E4E6E8] uppercase">
              Último artículo · {CATEGORIAS[destacado.categoria]} · {fechaEvento(destacado.publicado_en)}
            </span>
            <span className="titulo text-[30px] leading-none">{destacado.titulo}</span>
            {destacado.extracto && <span className="line-clamp-2 text-sm text-[#C4C7CA]">{destacado.extracto}</span>}
            <span className="mt-1 self-start rounded-full bg-blanco px-6 py-3 text-sm font-bold text-negro">Leer artículo</span>
          </span>
        </Link>
      )}
      <div className="sticky top-0 z-20 border-b border-white/[0.08] bg-negro/95 px-5 pt-[max(env(safe-area-inset-top),16px)] pb-3 backdrop-blur">
        <h1 className="titulo text-[26px] leading-none">Sixter News</h1>
        <div role="group" aria-label="Categoría" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          {[["", "Todas"] as [string, string], ...cats].map(([v, t]) => (
            <Link
              key={t}
              href={v ? `/app/news?cat=${v}` : "/app/news"}
              aria-current={cat === v ? "true" : undefined}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-semibold ${cat === v ? "border-blanco bg-blanco text-negro" : "border-white/20 text-[#B4B8BC]"}`}
            >
              {t}
            </Link>
          ))}
        </div>
      </div>
      <section className="flex flex-col gap-8 px-5 pt-6">
        {lista.slice(0, cuantos).map((p) => (
          <TarjetaNews key={p.id} p={p} oscuro base="/app/news" />
        ))}
        {lista.length === 0 && <p className="text-[13px] text-gris">No hay artículos en esta categoría.</p>}
        {lista.length > cuantos && (
          <Link
            href={`/app/news?${new URLSearchParams({ ...(cat ? { cat } : {}), n: String(cuantos + 12) })}`}
            scroll={false}
            className="flex h-12 items-center justify-center rounded-full border border-white/25 text-sm font-semibold"
          >
            Cargar más artículos
          </Link>
        )}
      </section>
    </>
  );
}

export default function PaginaNews({ searchParams }: { searchParams: Busqueda }) {
  return (
    <main className={PANTALLA}>
      <Suspense fallback={null}>
        <News searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
