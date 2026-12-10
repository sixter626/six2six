import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { TarjetaNews } from "@/components/web/tarjeta-news";
import { CATEGORIAS, paginaNews } from "@/lib/contenido";
import { fechaEvento } from "@/lib/fechas";

export const metadata = { title: "Sixter News · SIX2SIX" };

type Params = Promise<{ categoria?: string; pagina?: string }>;

function enlace(categoria: string | null, pagina = 1) {
  const q = new URLSearchParams();
  if (categoria) q.set("categoria", categoria);
  if (pagina > 1) q.set("pagina", String(pagina));
  const s = q.toString();
  return s ? `/news?${s}` : "/news";
}

/** Números visibles: 1 … 4 5 6 … 15 */
function numeros(actual: number, total: number): (number | "…")[] {
  const set = new Set([1, total, actual - 1, actual, actual + 1].filter((n) => n >= 1 && n <= total));
  const orden = [...set].sort((a, b) => a - b);
  const res: (number | "…")[] = [];
  orden.forEach((n, i) => {
    if (i > 0 && n - orden[i - 1] > 1) res.push("…");
    res.push(n);
  });
  return res;
}

async function Listado({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const categoria = sp.categoria && CATEGORIAS[sp.categoria] ? sp.categoria : null;
  const { destacado, posts, pagina, total } = await paginaNews(categoria, Number(sp.pagina) || 1);

  return (
    <>
      <nav aria-label="Filtrar noticias" className="flex flex-wrap gap-2">
        {[[null, "Todas"] as const, ...Object.entries(CATEGORIAS)].map(([id, label]) => {
          const activo = id === categoria;
          return (
            <Link
              key={label}
              href={enlace(id)}
              aria-current={activo ? "page" : undefined}
              className={`flex h-10 items-center rounded-full border px-5 text-sm font-semibold ${activo ? "border-blanco bg-blanco text-negro" : "border-white/25 hover:border-blanco"}`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {destacado && (
        <Link href={`/news/${destacado.slug}`} className="group grid items-end gap-8 md:grid-cols-2">
          <span className="relative block aspect-[4/3] overflow-hidden rounded-[10px] bg-superficie-oscura">
            {destacado.portada_url && (
              <Image src={destacado.portada_url} alt="" fill priority unoptimized={!destacado.portada_url.includes(".supabase.co/")} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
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

      {posts.length > 0 ? (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <TarjetaNews key={p.id} p={p} oscuro />
          ))}
        </div>
      ) : (
        !destacado && <p className="text-gris">Todavía no hay noticias en esta sección.</p>
      )}

      {total > 1 && (
        <nav aria-label="Páginas" className="flex items-center justify-center gap-2 text-sm font-semibold">
          {pagina > 1 && (
            <Link href={enlace(categoria, pagina - 1)} className="flex h-10 items-center rounded-full border border-white/25 px-5 hover:border-blanco">
              Anterior
            </Link>
          )}
          {numeros(pagina, total).map((n, i) =>
            n === "…" ? (
              <span key={`h${i}`} className="px-1 text-gris">…</span>
            ) : (
              <Link
                key={n}
                href={enlace(categoria, n)}
                aria-current={n === pagina ? "page" : undefined}
                className={`flex size-10 items-center justify-center rounded-full ${n === pagina ? "bg-blanco text-negro" : "hover:bg-white/10"}`}
              >
                {n}
              </Link>
            ),
          )}
          {pagina < total && (
            <Link href={enlace(categoria, pagina + 1)} className="flex h-10 items-center rounded-full border border-white/25 px-5 hover:border-blanco">
              Siguiente
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

export default function News({ searchParams }: { searchParams: Params }) {
  return (
    <div className="bg-negro text-blanco">
      <Cabecera solida />
      <main className="mx-auto flex max-w-[1440px] flex-col gap-12 px-5 pb-24 pt-10 md:px-12 md:pt-16">
        <h1 className="titulo text-5xl md:text-[88px]">Sixter News</h1>
        <Suspense fallback={<div className="h-[60vh]" />}>
          <Listado searchParams={searchParams} />
        </Suspense>
      </main>
      <Pie />
    </div>
  );
}
