"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BOTON_BLANCO, CAMPO, ROTULO } from "@/components/app/estilos";
import { guardarDatos } from "../acciones";

export function FormularioDatos(p: { nombre: string; apellidos: string; apodo: string; telefono: string; poblacion: string; email: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pendiente, empezar] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const datos = new FormData(e.currentTarget);
        empezar(async () => {
          const r = await guardarDatos(datos);
          if (r.error) setError(r.error);
          else router.push("/app/perfil");
        });
      }}
      className="flex flex-col gap-4"
    >
      <label className={ROTULO}>
        Nombre
        <input name="nombre" required defaultValue={p.nombre} autoComplete="given-name" className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Apellidos
        <input name="apellidos" defaultValue={p.apellidos} autoComplete="family-name" className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Nickname
        <input name="apodo" defaultValue={p.apodo} placeholder="Cómo te conocen en SIX2SIX" maxLength={30} className={CAMPO} />
        <span className="text-xs font-normal text-[#8A9096]">Sale en tu carnet debajo de tu nombre.</span>
      </label>
      <label className={ROTULO}>
        Teléfono
        <input name="telefono" type="tel" defaultValue={p.telefono} autoComplete="tel" className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Población
        <input name="poblacion" defaultValue={p.poblacion} autoComplete="address-level2" className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Email
        <input value={p.email} disabled className={`${CAMPO} opacity-60`} />
        <span className="text-xs font-normal text-[#8A9096]">Es tu acceso a la app. Para cambiarlo, escribe al equipo.</span>
      </label>
      {error && (
        <p role="alert" className="m-0 text-[13px] text-[#FF8A80]">
          {error}
        </p>
      )}
      <button type="submit" disabled={pendiente} className={`${BOTON_BLANCO} mt-2`}>
        {pendiente ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
