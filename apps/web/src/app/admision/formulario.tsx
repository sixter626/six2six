"use client";

import { useState } from "react";
import Link from "next/link";
import { crearClienteNavegador } from "@/lib/supabase/client";

type Opcion = { slug: string; nombre: string; meta: string; tipo: string };

const CAMPO = "h-12 w-full border border-linea bg-blanco px-4 text-base outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-2 text-sm font-semibold";

export function FormularioAdmision({ eventos }: { eventos: Opcion[] }) {
  const [estado, setEstado] = useState<"inicio" | "enviando" | "enviado" | "error">("inicio");

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim() || null;
    const elegidos = eventos.filter((x) => f.getAll("eventos").includes(x.slug));
    setEstado("enviando");
    const { error } = await crearClienteNavegador()
      .from("solicitudes_admision")
      .insert({
        nombre: v("nombre"),
        apellidos: v("apellidos"),
        email: v("email"),
        telefono: v("telefono"),
        poblacion: v("poblacion"),
        coche_marca: v("marca"),
        coche_modelo: v("modelo"),
        coche_anio: v("anio") ? Number(v("anio")) : null,
        padrino: v("padrino"),
        eventos_interes: [...new Set(elegidos.map((x) => x.tipo))],
        notas_internas: elegidos.length ? `Eventos de interés: ${elegidos.map((x) => x.nombre).join(", ")}` : null,
        acepta_privacidad: f.get("privacidad") === "on",
      });
    setEstado(error ? "error" : "enviado");
  }

  if (estado === "enviado")
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <h2 className="titulo text-4xl">Gracias</h2>
        <p className="text-lg text-gris-oscuro">Hemos recibido tu solicitud. Te contactaremos personalmente.</p>
        <Link href="/membership" className="rounded-full border border-negro px-6 py-3 font-bold">
          Volver a Membership
        </Link>
      </div>
    );

  return (
    <form onSubmit={enviar} className="flex flex-col gap-10">
      <fieldset className="flex flex-col gap-5">
        <legend className="pb-4 text-xs font-bold tracking-[0.16em] text-gris-oscuro">SOBRE TI</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <label className={ETIQ}>Nombre<input name="nombre" required autoComplete="given-name" className={CAMPO} /></label>
          <label className={ETIQ}>Apellidos<input name="apellidos" required autoComplete="family-name" className={CAMPO} /></label>
          <label className={ETIQ}>Email<input name="email" type="email" required autoComplete="email" className={CAMPO} /></label>
          <label className={ETIQ}>Teléfono<input name="telefono" type="tel" required autoComplete="tel" className={CAMPO} /></label>
          <label className={ETIQ}>Población<input name="poblacion" autoComplete="address-level2" className={CAMPO} /></label>
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-5">
        <legend className="pb-4 text-xs font-bold tracking-[0.16em] text-gris-oscuro">TU DEPORTIVO</legend>
        <div className="grid gap-5 md:grid-cols-3">
          <label className={ETIQ}>Marca<input name="marca" required className={CAMPO} /></label>
          <label className={ETIQ}>Modelo<input name="modelo" required className={CAMPO} /></label>
          <label className={ETIQ}>Año<input name="anio" type="number" min={1950} max={2030} className={CAMPO} /></label>
        </div>
        <label className={ETIQ}>¿Te presenta algún Sixter?<input name="padrino" placeholder="Nombre del Sixter" className={CAMPO} /></label>
      </fieldset>
      {eventos.length > 0 && (
        <fieldset className="flex flex-col gap-4">
          <legend className="pb-2 text-sm font-semibold">¿Hay algún evento en el que te gustaría participar especialmente?</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {eventos.map((x) => (
              <label key={x.slug} className="flex cursor-pointer items-center gap-3 border border-linea p-4 has-[:checked]:border-negro">
                <input type="checkbox" name="eventos" value={x.slug} className="h-5 w-5 accent-verde" />
                <span className="flex flex-col">
                  <span className="font-semibold">{x.nombre}</span>
                  <span className="text-sm text-gris-oscuro">{x.meta}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="privacidad" required className="mt-0.5 h-5 w-5 accent-verde" />
        <span>
          He leído la{" "}
          <Link href="/legal" className="underline">
            política de privacidad
          </Link>{" "}
          y acepto que SIX2SIX me contacte en relación con mi solicitud.
        </span>
      </label>
      <div className="flex flex-col items-start gap-3">
        <button type="submit" disabled={estado === "enviando"} className="h-14 rounded-full bg-verde px-10 font-bold text-blanco disabled:opacity-60">
          {estado === "enviando" ? "Enviando…" : "Enviar solicitud"}
        </button>
        <span className="text-sm text-gris-oscuro">Si se aprueba, recibirás tu invitación a la app.</span>
        {estado === "error" && (
          <p role="alert" className="font-semibold text-red-700">
            No se ha podido enviar. Inténtalo de nuevo en unos minutos.
          </p>
        )}
      </div>
    </form>
  );
}
