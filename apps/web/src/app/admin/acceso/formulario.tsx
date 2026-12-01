"use client";

import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

export function FormularioAcceso() {
  const [estado, setEstado] = useState<"inicio" | "enviando" | "enviado" | "error">("inicio");
  const [mensaje, setMensaje] = useState("");

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim();
    setEstado("enviando");
    const supabase = crearClienteNavegador();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/admin/auth/callback` },
    });
    if (error) {
      setMensaje(error.message);
      setEstado("error");
    } else {
      setEstado("enviado");
    }
  }

  if (estado === "enviado") {
    return (
      <div role="status" className="flex flex-col gap-3">
        <h2 className="titulo text-2xl">Revisa tu correo</h2>
        <p className="text-gris-oscuro">
          Te hemos enviado un enlace para entrar. Ábrelo desde este mismo navegador.
        </p>
        <button type="button" onClick={() => setEstado("inicio")} className="self-start font-semibold text-verde-texto underline">
          Usar otro email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@email.com"
          className="h-12 border border-linea px-4 text-base font-normal outline-none focus:border-negro"
        />
      </label>
      <button
        type="submit"
        disabled={estado === "enviando"}
        className="h-12 rounded-full bg-negro px-6 font-bold text-blanco disabled:opacity-60"
      >
        {estado === "enviando" ? "Enviando…" : "Enviar enlace de acceso"}
      </button>
      {estado === "error" && (
        <p role="alert" className="text-sm text-red-700">
          No hemos podido enviar el enlace: {mensaje}
        </p>
      )}
    </form>
  );
}
