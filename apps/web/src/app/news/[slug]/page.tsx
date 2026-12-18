import { Suspense } from "react";
import { Cabecera } from "@/components/web/cabecera";
import { Pie } from "@/components/web/pie";
import { ArticuloNews } from "@/components/plantillas/articulo-news";

async function Articulo({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ArticuloNews slug={slug} />;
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
