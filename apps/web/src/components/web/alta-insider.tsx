"use client";

import Link from "next/link";
import { useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

// Alta como Sixter Insider: solo el email. La lógica está en Supabase (alta_insider):
// guarda el alta y crea o actualiza el contacto en HubSpot con la etiqueta "Insider".
export function AltaInsider() {
  const [email, setEmail] = useState("");
  const [acepto, setAcepto] = useState(false);
  const [estado, setEstado] = useState<"inicio" | "enviando" | "ok" | "error">("inicio");
  const [error, setError] = useState("");

  async function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    if (!acepto) {
      setError("Marca la casilla para poder escribirte.");
      setEstado("error");
      return;
    }
    setEstado("enviando");
    const { error: e } = await crearClienteNavegador().rpc("alta_insider", { p_email: email, p_origen: "web" });
    if (e) {
      setError(e.message.includes("email_no_valido") ? "Revisa el email: no parece correcto." : "No se ha podido completar. Inténtalo de nuevo en un momento.");
      setEstado("error");
      return;
    }
    setEstado("ok");
  }

  return (
    <div className="relative overflow-hidden rounded-[10px] bg-negro px-6 py-10 text-blanco md:px-14 md:py-16">
      <span aria-hidden="true" className="pointer-events-none absolute -top-40 -right-40 h-[420px] w-[420px] rounded-full bg-verde/25 blur-[120px]" />
      <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16">
        <div className="flex flex-col gap-4">
          <span className="text-xs font-bold tracking-[0.16em] text-verde">SIXTER INSIDER</span>
          <h2 className="titulo text-4xl leading-[0.95] md:text-5xl">Sigue la comunidad de cerca</h2>
          <p className="max-w-xl text-lg text-[#C4C7CA]">
            Aún sin Membership, puedes estar al tanto de todo lo que pasa en SIX2SIX.
          </p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {["Actualidad por email", "Canales de difusión", "Ventas privadas de la Shop"].map((t) => (
              <li key={t} className="rounded-full border border-white/25 px-3.5 py-1.5 text-[13px] font-semibold">
                {t}
              </li>
            ))}
          </ul>
        </div>

        {estado === "ok" ? (
          <div role="status" className="flex flex-col gap-2 rounded-[10px] border border-verde/60 bg-verde/10 p-6">
            <span className="text-lg font-extrabold">Ya eres Sixter Insider</span>
            <span className="text-[15px] text-[#C4C7CA]">Te escribiremos a {email.trim().toLowerCase()} con lo próximo de la comunidad.</span>
          </div>
        ) : (
          <form onSubmit={enviar} className="flex flex-col gap-4" noValidate>
            <label htmlFor="insider-email" className="text-[13px] font-semibold text-[#C4C7CA]">
              Tu email
            </label>
            <div className="flex flex-col gap-2 rounded-full bg-white/10 p-1.5 ring-1 ring-white/20 focus-within:ring-verde sm:flex-row">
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
                className="h-12 min-w-0 flex-1 bg-transparent px-5 text-base text-blanco outline-none placeholder:text-white/40"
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
                Acepto recibir comunicaciones de SIX2SIX. Puedes darte de baja cuando quieras.{" "}
                <Link href="/legal" className="underline">
                  Privacidad
                </Link>
              </span>
            </label>
            {estado === "error" && (
              <p role="alert" className="text-[13px] font-semibold text-[#FF8A80]">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
