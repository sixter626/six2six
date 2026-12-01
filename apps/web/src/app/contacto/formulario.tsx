"use client";

import { useState } from "react";
import Link from "next/link";
import { crearClienteNavegador } from "@/lib/supabase/client";

const CAMPO = "h-12 w-full border border-linea bg-blanco px-4 text-base outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-2 text-sm font-semibold";
const ASUNTOS = ["Información general", "Sponsors y colaboraciones", "Sixter Insider", "Prensa", "Otro"];

export function FormularioContacto({ asuntoInicial }: { asuntoInicial: string }) {
  const [estado, setEstado] = useState<"inicio" | "enviando" | "enviado" | "error">("inicio");

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setEstado("enviando");
    const { error } = await crearClienteNavegador()
      .from("mensajes_contacto")
      .insert({
        nombre: String(f.get("nombre")),
        email: String(f.get("email")),
        telefono: String(f.get("telefono") || "") || null,
        asunto: String(f.get("asunto")),
        mensaje: String(f.get("mensaje")),
        acepta_privacidad: f.get("privacidad") === "on",
      });
    if (!error) form.reset();
    setEstado(error ? "error" : "enviado");
  }

  if (estado === "enviado")
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <h2 className="titulo text-3xl">Mensaje enviado</h2>
        <p className="text-lg text-gris-oscuro">Gracias. Te contestaremos en breve.</p>
        <button type="button" onClick={() => setEstado("inicio")} className="font-bold underline">
          Escribir otro mensaje
        </button>
      </div>
    );

  return (
    <form onSubmit={enviar} className="flex flex-col gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <label className={ETIQ}>Nombre<input name="nombre" required autoComplete="name" className={CAMPO} /></label>
        <label className={ETIQ}>Email<input name="email" type="email" required autoComplete="email" className={CAMPO} /></label>
        <label className={ETIQ}>Teléfono (opcional)<input name="telefono" type="tel" autoComplete="tel" className={CAMPO} /></label>
        <label className={ETIQ}>
          Asunto
          <select name="asunto" defaultValue={asuntoInicial} className={CAMPO}>
            {ASUNTOS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
      </div>
      <label className={ETIQ}>
        Mensaje
        <textarea name="mensaje" required rows={6} className="w-full border border-linea p-4 text-base outline-none focus:border-negro" />
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="privacidad" required className="mt-0.5 h-5 w-5 accent-verde" />
        <span>
          He leído y acepto la{" "}
          <Link href="/legal" className="underline">
            política de privacidad
          </Link>
          .
        </span>
      </label>
      <button type="submit" disabled={estado === "enviando"} className="h-14 self-start rounded-full bg-negro px-10 font-bold text-blanco disabled:opacity-60">
        {estado === "enviando" ? "Enviando…" : "Enviar mensaje"}
      </button>
      {estado === "error" && (
        <p role="alert" className="font-semibold text-red-700">
          No se ha podido enviar. Inténtalo de nuevo en unos minutos.
        </p>
      )}
    </form>
  );
}
