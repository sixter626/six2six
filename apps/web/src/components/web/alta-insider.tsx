"use client";

import Link from "next/link";
import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

// Alta como Sixter Insider: solo el email. La lógica está en Supabase (alta_insider):
// guarda el alta y crea o actualiza el contacto en HubSpot con la etiqueta "Insider".
export function AltaInsider() {
  const [email, setEmail] = useState("");
  const [acepto, setAcepto] = useState(false);
  const [estado, setEstado] = useState<"inicio" | "enviando" | "ok" | "error">(
    "inicio",
  );
  const [error, setError] = useState("");

  async function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    if (!acepto) {
      setError("Marca la casilla para poder escribirte.");
      setEstado("error");
      return;
    }
    setEstado("enviando");
    const { error: e } = await crearClienteNavegador().rpc("alta_insider", {
      p_email: email,
      p_origen: "web",
    });
    if (e) {
      setError(
        e.message.includes("email_no_valido")
          ? "Revisa el email: no parece correcto."
          : "No se ha podido completar. Inténtalo de nuevo en un momento.",
      );
      setEstado("error");
      return;
    }
    setEstado("ok");
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-8 rounded-[10px] border border-blanco px-6 py-10 text-blanco md:gap-12 md:px-14 md:py-14">
      <div className="flex max-w-[720px] flex-[1_1_360px] flex-col gap-4">
        <span className="titulo text-[34px] leading-[0.95] md:text-[52px]">
          Sixter Insider
        </span>
        <p className="m-0 text-lg leading-[1.5] font-medium text-blanco md:text-[22px]">
          Para seguir la comunidad de cerca: actualidad por email, canales de
          difusión y ventas privadas de la Shop. Solo necesitamos tu email.
        </p>
      </div>
      <div className="w-full flex-[1_1_420px] lg:max-w-[520px]">
        {estado === "ok" ? (
          <div
            role="status"
            className="flex flex-col gap-2 rounded-[10px] border border-verde/60 bg-verde/10 p-6"
          >
            <span className="text-lg font-extrabold">
              Ya eres Sixter Insider
            </span>
            <span className="text-[15px] text-[#C4C7CA]">
              Te escribiremos a {email.trim().toLowerCase()} con lo próximo de
              la comunidad.
            </span>
          </div>
        ) : (
          <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
            <label
              htmlFor="insider-email"
              className="text-[13px] font-semibold text-[#C4C7CA]"
            >
              Tu email
            </label>
            <div className="flex flex-col gap-2 rounded-[28px] bg-blanco p-1.5 ring-2 ring-transparent focus-within:ring-verde sm:flex-row sm:rounded-full">
              <input
                id="insider-email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="nombre@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (estado === "error") setEstado("inicio");
                }}
                className="h-12 min-w-0 flex-1 bg-transparent px-5 text-base text-negro outline-none placeholder:text-[#8A8F94]"
              />
              <button
                type="submit"
                disabled={estado === "enviando" || !email.trim()}
                className="h-12 shrink-0 rounded-full bg-verde px-7 text-[15px] font-bold text-blanco transition disabled:opacity-50"
              >
                {estado === "enviando" ? "Enviando…" : "Unirme"}
              </button>
            </div>
            <label className="flex items-start gap-2.5 text-[13px] leading-snug text-[#C4C7CA]">
              <input
                type="checkbox"
                checked={acepto}
                onChange={(e) => {
                  setAcepto(e.target.checked);
                  if (estado === "error") setEstado("inicio");
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#00904F]"
              />
              <span>
                Acepto recibir comunicaciones de SIX2SIX. Puedes darte de baja
                cuando quieras.{" "}
                <Link href="/legal" className="underline">
                  Privacidad
                </Link>
              </span>
            </label>
            {estado === "error" && (
              <p
                role="alert"
                className="text-[13px] font-semibold text-[#FF8A80]"
              >
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
