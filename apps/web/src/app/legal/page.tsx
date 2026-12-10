import { Suspense } from "react";
import Link from "next/link";
import { CabeceraPagina, Pagina } from "@/components/web/pagina";
import { DOCUMENTOS } from "./documentos";

export const metadata = { title: "Información legal · SIX2SIX" };

async function Documento({ searchParams }: { searchParams: Promise<{ doc?: string }> }) {
  const { doc } = await searchParams;
  const actual = DOCUMENTOS.find((d) => d.id === doc) ?? DOCUMENTOS[0];
  return (
    <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
      <nav aria-label="Documentos legales" className="flex flex-row flex-wrap gap-2 lg:flex-col">
        {DOCUMENTOS.map((d) => (
          <Link
            key={d.id}
            href={`/legal?doc=${d.id}`}
            aria-current={d.id === actual.id ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm ${d.id === actual.id ? "bg-superficie font-bold" : "text-gris-oscuro hover:text-negro"}`}
          >
            {d.titulo}
          </Link>
        ))}
      </nav>
      <article className="flex max-w-3xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 className="titulo text-3xl md:text-4xl">{actual.titulo}</h2>
          {actual.actualizado && <p className="text-sm text-gris-oscuro">{actual.actualizado}</p>}
        </div>
        {actual.pendiente && (
          <p className="rounded-[10px] border border-linea bg-superficie p-4 text-sm">Documento pendiente de redactar o validar por el asesor legal.</p>
        )}
        {actual.secciones.map((s) => (
          <section key={s.h} className="flex flex-col gap-3">
            <h3 className="text-lg font-bold">{s.h}</h3>
            {s.p.map((p) => (
              <p key={p} className="leading-relaxed text-gris-oscuro">
                {p}
              </p>
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}

export default function Legal({ searchParams }: { searchParams: Promise<{ doc?: string }> }) {
  return (
    <Pagina>
      <CabeceraPagina antetitulo="INFORMACIÓN LEGAL" titulo="Legal" />
      <main className="mx-auto max-w-[1440px] px-5 py-14 md:px-12 md:py-20">
        <Suspense fallback={null}>
          <Documento searchParams={searchParams} />
        </Suspense>
      </main>
    </Pagina>
  );
}
