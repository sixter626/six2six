import { Suspense } from "react";
import { ArticuloNews } from "@/components/plantillas/articulo-news";
import { BarraApp } from "@/components/app/barra";

// Misma plantilla de artículo que la web.
async function Articulo({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ArticuloNews slug={slug} app />;
}

export default function ArticuloApp({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <div className="bg-negro">
        <BarraApp atras="/app/news" titulo="Sixter News" />
      </div>
      <main className="bg-blanco text-negro">
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Articulo params={params} />
        </Suspense>
      </main>
    </>
  );
}
