import { Suspense } from "react";
import { FichaEvento } from "@/components/plantillas/ficha-evento";

// Misma ficha que en la web; en la app el botón es "Inscríbete".
async function Ficha({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <FichaEvento slug={slug} app />;
}

export default function EventoApp({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-negro" />}>
      <Ficha params={params} />
    </Suspense>
  );
}
