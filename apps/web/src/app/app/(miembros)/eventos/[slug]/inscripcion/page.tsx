import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { exigirMiembro, urlsGaraje } from "@/lib/app";
import { etiquetaTipo } from "@/lib/eventos";
import { fechaEvento } from "@/lib/fechas";
import { BarraApp } from "@/components/app/barra";
import { PANTALLA } from "@/components/app/estilos";
import { FormularioInscripcion } from "./formulario";

export const metadata = { title: "Inscripción · SIX2SIX" };

async function Inscripcion({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, perfil } = await exigirMiembro();
  const { data: e } = await supabase
    .from("eventos")
    .select("id, slug, titulo, tipo, fecha_inicio, fecha_fin, poster_url, hero_tipo, hero_url, lugar_salida, distancia_km, plazas_totales")
    .eq("slug", slug)
    .eq("publicado", true)
    .maybeSingle();
  if (!e) notFound();

  const [{ data: previa }, { data: tarifas }, { data: acomp }, { data: coches }, { data: fiscales }, { data: saldo }, { data: plazas }] = await Promise.all([
    supabase.from("inscripciones").select("estado").eq("evento_id", e.id).eq("perfil_id", perfil.id).maybeSingle(),
    supabase.from("tarifas_evento").select("id, nombre, descripcion, precio, solo_nivel, con_coche").eq("evento_id", e.id).order("orden"),
    supabase.from("tarifas_acompanante").select("nombre, precio, maximo").eq("evento_id", e.id).order("precio").limit(1).maybeSingle(),
    supabase.from("coches").select("id, marca, modelo, anio, principal, coche_fotos(storage_path, orden)").eq("perfil_id", perfil.id).order("principal", { ascending: false }),
    supabase.from("datos_facturacion").select("id, tipo, nombre_fiscal, nif").eq("perfil_id", perfil.id).order("predeterminado", { ascending: false }),
    supabase.rpc("mi_saldo"),
    supabase.from("plazas_evento").select("coches_libres").eq("evento_id", e.id).maybeSingle(),
  ]);
  if (previa && ["pagada", "lista_espera"].includes(previa.estado)) redirect(`/app/eventos/${slug}/confirmado`);

  const portadas = (coches ?? []).map((c) => [...(c.coche_fotos as { storage_path: string; orden: number }[])].sort((a, b) => a.orden - b.orden)[0]?.storage_path).filter(Boolean) as string[];
  const urls = await urlsGaraje(supabase, portadas);
  const libres = e.plazas_totales == null ? null : Math.max(0, plazas?.coches_libres ?? e.plazas_totales);
  const hora = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" }).format(new Date(e.fecha_inicio));
  const foto = (e.hero_tipo === "imagen" && e.hero_url) || e.poster_url;

  return (
    <>
      <div className="relative h-[240px] bg-[#2A2C2F]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {foto && <img src={foto} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-b from-negro/30 via-negro/0 to-negro" />
        <BarraApp atras={`/app/eventos/${slug}`} sobreFoto />
        <div className="absolute inset-x-5 bottom-5 flex flex-col gap-2.5">
          <span className="self-start rounded-full border border-white/80 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase">{etiquetaTipo(e.tipo)}</span>
          <h1 className="titulo text-[30px] leading-[0.95]">{e.titulo}</h1>
          <span className="text-sm text-[#D0D3D6]">
            {fechaEvento(e.fecha_inicio, e.fecha_fin)}
            {e.lugar_salida ? ` · ${e.lugar_salida}` : ""}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 px-5 pt-2">
        {[
          ["Salida", hora],
          ["Distancia", e.distancia_km ? `${e.distancia_km} km` : "—"],
          ["Plazas", libres == null ? "Abiertas" : libres > 0 ? `${libres} libres` : "Completo"],
        ].map(([k, v]) => (
          <span key={k} className="flex flex-col gap-0.5 rounded-[5px] border border-white/[0.08] bg-superficie-oscura p-3">
            <span className="text-[10px] font-semibold tracking-[0.2em] text-gris uppercase">{k}</span>
            <span className="text-[15px] font-semibold">{v}</span>
          </span>
        ))}
      </div>
      {tarifas?.length ? (
        <FormularioInscripcion
          evento={e.id}
          tarifas={(tarifas ?? [])
            .filter((t) => !t.solo_nivel || t.solo_nivel === perfil.nivel)
            .map((t) => ({ id: t.id, nombre: t.nombre, descripcion: t.descripcion, precio: Number(t.precio), conCoche: t.con_coche }))}
          acompanante={acomp ? { nombre: acomp.nombre, precio: Number(acomp.precio), maximo: acomp.maximo } : null}
          coches={(coches ?? []).map((c, i) => ({
            id: c.id,
            marca: c.marca,
            modelo: c.modelo,
            anio: c.anio,
            principal: c.principal,
            foto: urls[portadas[i]] ?? null,
          }))}
          fiscales={(fiscales ?? []).map((f) => ({ id: f.id, nombre: f.nombre_fiscal, detalle: `${f.tipo === "empresa" ? "Empresa" : "Persona"} · ${f.nif}` }))}
          saldo={Number(saldo ?? 0)}
          completo={libres === 0 && previa?.estado !== "oferta"}
          nombre={[perfil.nombre, perfil.apellidos].filter(Boolean).join(" ")}
        />
      ) : (
        <p className="mx-5 mt-6 rounded-[10px] border border-white/[0.08] bg-superficie-oscura p-4 text-[13px] text-[#B4B8BC]">
          La inscripción de este evento aún no está abierta. Te avisaremos en cuanto se publiquen las tarifas.
        </p>
      )}
    </>
  );
}

export default function PaginaInscripcion({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className={`${PANTALLA} pb-10`}>
      <Suspense fallback={<div className="h-[240px] bg-[#2A2C2F]" />}>
        <Inscripcion params={params} />
      </Suspense>
    </main>
  );
}
