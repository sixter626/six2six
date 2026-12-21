import { Suspense } from "react";
import { notFound } from "next/navigation";
import { exigirMiembro, urlsGaraje } from "@/lib/app";
import { BarraApp } from "@/components/app/barra";
import { PANTALLA } from "@/components/app/estilos";
import { FormularioCoche } from "@/components/app/formulario-coche";

export const metadata = { title: "Mi coche · SIX2SIX" };

async function Formulario({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, perfil } = await exigirMiembro();
  const [{ data: c }, { data: privado }] = await Promise.all([
    supabase
      .from("coches")
      .select("id, marca, modelo, anio, color, principal, en_venta, coche_fotos(id, storage_path, orden)")
      .eq("id", id)
      .eq("perfil_id", perfil.id)
      .maybeSingle(),
    supabase.from("coches_privado").select("matricula").eq("coche_id", id).maybeSingle(),
  ]);
  if (!c) notFound();
  const fotos = [...(c.coche_fotos as { id: string; storage_path: string; orden: number }[])].sort((a, b) => a.orden - b.orden);
  const urls = await urlsGaraje(supabase, fotos.map((f) => f.storage_path));
  return (
    <FormularioCoche
      perfilId={perfil.id}
      volver="/app/garaje"
      coche={{
        id: c.id,
        marca: c.marca,
        modelo: c.modelo,
        anio: c.anio,
        color: c.color,
        principal: c.principal,
        en_venta: c.en_venta,
        matricula: privado?.matricula ?? null,
        fotos: fotos.map((f) => ({ id: f.id, storage_path: f.storage_path, url: urls[f.storage_path] ?? null })),
      }}
    />
  );
}

export default function EditarCoche({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className={PANTALLA}>
      <BarraApp atras="/app/garaje" titulo="Mi coche" />
      <div className="px-5 pt-4">
        <Suspense fallback={null}>
          <Formulario params={params} />
        </Suspense>
      </div>
    </main>
  );
}
