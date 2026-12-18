import { Suspense } from "react";
import { Pie } from "@/components/web/pie";
import { FichaEvento } from "@/components/plantillas/ficha-evento";

async function Ficha({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <FichaEvento slug={slug} />;
}

export default function PaginaEvento({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <Suspense fallback={<div className="min-h-screen bg-negro" />}>
        <Ficha params={params} />
      </Suspense>
      <Pie />
    </>
  );
}
