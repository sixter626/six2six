import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/server";
import { CATEGORIAS } from "@/lib/contenido";
import { fechaCorta } from "@/lib/fechas";
import { cambiarCategoria } from "./acciones";

const POR_PAGINA = 50;

export default async function NewsAdmin({ searchParams }: { searchParams: Promise<{ q?: string; categoria?: string; pagina?: string }> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const categoria = sp.categoria && CATEGORIAS[sp.categoria] ? sp.categoria : "";
  const pagina = Math.max(1, Number(sp.pagina) || 1);

  const supabase = await crearClienteServidor();
  let consulta = supabase
    .from("posts")
    .select("id, titulo, categoria, etiquetas, publicado_en, exclusivo, ejemplo, portada_url, evento:eventos!posts_evento_id_fkey(titulo)", { count: "exact" })
    .order("publicado_en", { ascending: false, nullsFirst: true })
    .range((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA - 1);
  if (q) consulta = consulta.ilike("titulo", `%${q}%`);
  if (categoria) consulta = consulta.eq("categoria", categoria);
  const { data: posts, count, error } = await consulta;
  const total = Math.max(1, Math.ceil((count ?? 0) / POR_PAGINA));

  const url = (p: number) => {
    const s = new URLSearchParams();
    if (q) s.set("q", q);
    if (categoria) s.set("categoria", categoria);
    if (p > 1) s.set("pagina", String(p));
    return `/admin/news${s.toString() ? `?${s}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="titulo text-2xl">News</h1>
          <p className="text-gris-oscuro">{count ?? 0} artículos. Lo que guardes aquí sale en la web y en la app.</p>
        </div>
        <Link href="/admin/news/nuevo" className="rounded-full bg-verde px-5 py-2 font-bold text-blanco">
          Nuevo artículo
        </Link>
      </div>

      <form className="tarjeta flex flex-wrap gap-3 !py-4">
        <input name="q" defaultValue={q} placeholder="Buscar por título" className="h-9 min-w-[240px] flex-1 border border-linea px-3" />
        <select name="categoria" defaultValue={categoria} className="h-9 border border-linea px-3">
          <option value="">Todas las categorías</option>
          {Object.entries(CATEGORIAS).map(([id, l]) => (
            <option key={id} value={id}>{l}</option>
          ))}
        </select>
        <button className="h-9 rounded-full border border-negro px-4 font-semibold">Filtrar</button>
      </form>

      {error && <p role="alert">No se pudieron cargar los artículos: {error.message}</p>}

      {posts && posts.length > 0 && (
        <form action={cambiarCategoria} className="tarjeta flex flex-col !p-0 overflow-hidden">
          <input type="hidden" name="volver" value={url(pagina)} />
          <div className="flex flex-wrap items-center gap-3 border-b border-linea px-5 py-3 text-[13px]">
            <span className="font-semibold">Con los marcados:</span>
            <select name="categoria" required defaultValue="" className="h-9 border border-linea bg-blanco px-3">
              <option value="" disabled>Cambiar categoría a…</option>
              {Object.entries(CATEGORIAS).map(([id, l]) => (
                <option key={id} value={id}>{l}</option>
              ))}
            </select>
            <button className="h-9 rounded-full bg-negro px-4 font-semibold text-blanco">Aplicar</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-linea bg-superficie text-xs font-bold tracking-widest text-gris-oscuro uppercase">
                  <th className="w-8 py-3 pl-5 pr-2"><span className="sr-only">Marcar</span></th>
                  <th className="py-3 pl-5 pr-4">Artículo</th>
                  <th className="py-3 pr-4">Categoría</th>
                  <th className="py-3 pr-4">Fecha</th>
                  <th className="py-3 pr-5">Estado</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => {
                  const ev = (Array.isArray(p.evento) ? p.evento[0] : p.evento) as { titulo: string } | null;
                  return (
                    <tr key={p.id} className="border-b border-linea align-top last:border-0 hover:bg-superficie/60">
                      <td className="py-4 pl-5 pr-2">
                        <input type="checkbox" name="ids" value={p.id} aria-label={`Marcar ${p.titulo}`} className="size-4" />
                      </td>
                      <td className="py-4 pr-4">
                        <span className="flex gap-3">
                          <span className="block size-12 shrink-0 overflow-hidden bg-superficie">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {p.portada_url && <img src={p.portada_url} alt="" loading="lazy" className="size-full object-cover" />}
                          </span>
                          <span className="flex flex-col">
                            <Link href={`/admin/news/${p.id}`} className="font-semibold hover:underline">{p.titulo}</Link>
                            {ev && <span className="text-[13px] text-verde-texto">Crónica de: {ev.titulo}</span>}
                            {p.etiquetas?.length > 0 && <span className="text-xs text-gris-oscuro">Wix: {p.etiquetas.join(", ")}</span>}
                          </span>
                        </span>
                      </td>
                      <td className="py-4 pr-4">{CATEGORIAS[p.categoria] ?? p.categoria}</td>
                      <td className="py-4 pr-4 whitespace-nowrap">{p.publicado_en ? fechaCorta(p.publicado_en) : "—"}</td>
                      <td className="py-4 pr-5">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.publicado_en ? "bg-verde text-blanco" : "bg-superficie text-gris-oscuro"}`}>
                          {p.publicado_en ? "Publicado" : "Borrador"}
                        </span>
                        {p.exclusivo && <span className="ml-2 rounded-full border border-linea px-3 py-1 text-xs font-bold">Miembros</span>}
                        {p.ejemplo && <span className="ml-2 rounded-full border border-linea px-3 py-1 text-xs font-bold text-gris-oscuro">Ejemplo</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </form>
      )}
      {posts && posts.length === 0 && <p className="tarjeta text-gris-oscuro">No hay artículos con ese filtro.</p>}

      {total > 1 && (
        <nav aria-label="Páginas" className="flex items-center gap-3 text-[13px] font-semibold">
          {pagina > 1 && <Link href={url(pagina - 1)} className="rounded-full border border-linea px-4 py-2">Anterior</Link>}
          <span className="text-gris-oscuro">Página {pagina} de {total}</span>
          {pagina < total && <Link href={url(pagina + 1)} className="rounded-full border border-linea px-4 py-2">Siguiente</Link>}
        </nav>
      )}
    </div>
  );
}
