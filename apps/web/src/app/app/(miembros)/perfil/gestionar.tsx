"use client";

import { useState, useTransition } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

// Abre el portal de Stripe: cambiar tarjeta, ver recibos o cancelar la renovación.
export function GestionarMembership() {
  const [error, setError] = useState("");
  const [pendiente, empezar] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={pendiente}
        onClick={() =>
          empezar(async () => {
            setError("");
            const { data, error } = await crearClienteNavegador().functions.invoke("membership-portal", { body: { origen: window.location.origin } });
            if (error || !data?.url) return setError("No hemos podido abrir la gestión del pago. Inténtalo más tarde.");
            window.location.href = data.url;
          })
        }
        className="self-start text-[13px] font-semibold text-verde disabled:opacity-50"
      >
        {pendiente ? "Abriendo…" : "Gestionar pago o cancelar renovación"}
      </button>
      {error && <span className="text-xs text-[#FF8A80]">{error}</span>}
    </>
  );
}
