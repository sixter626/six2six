"use client";

import { useState } from "react";
import { ChevronLeft, Info, MailCheck } from "lucide-react";
import { crearClienteNavegador } from "@/lib/supabase/client";
import {
  BOTON_BLANCO,
  BOTON_BORDE,
  CAMPO,
  ROTULO,
  TEXTO,
  TITULO,
} from "@/components/app/estilos";

type Paso = "inicio" | "email" | "enviado";

export function FormularioAccesoApp({
  portada,
  aviso: avisoEnlace,
}: {
  portada: React.ReactNode;
  aviso: React.ReactNode;
}) {
  const [paso, setPaso] = useState<Paso>("inicio");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(
      new FormData(e.currentTarget).get("email") || "",
    ).trim();
    setEnviando(true);
    setError("");
    const { error } = await crearClienteNavegador().auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/app/auth/callback`,
      },
    });
    setEnviando(false);
    if (error)
      setError(
        "No hemos podido enviar el enlace. Revisa el email e inténtalo de nuevo.",
      );
    else setPaso("enviado");
  }

  if (paso === "email" || paso === "enviado") {
    return (
      <div className="flex flex-col gap-6 px-6 pt-[max(env(safe-area-inset-top),20px)]">
        <button
          type="button"
          onClick={() => setPaso("inicio")}
          aria-label="Atrás"
          className="-ml-2.5 flex h-11 w-11 items-center justify-center"
        >
          <ChevronLeft size={26} />
        </button>
        {paso === "email" ? (
          <form onSubmit={enviar} className="flex flex-col gap-5">
            <div className="flex flex-col gap-3">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-gris">
                ACCESO CON EMAIL
              </span>
              <h2 className={TITULO}>
                Te enviamos
                <br />
                un enlace
              </h2>
              <p className={TEXTO}>
                Sin contraseñas. Usa el mismo email en el que recibiste tu
                invitación.
              </p>
            </div>
            <label className={ROTULO}>
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="tu@email.com"
                className={CAMPO}
                autoFocus
              />
            </label>
            <button type="submit" disabled={enviando} className={BOTON_BLANCO}>
              {enviando ? "Enviando…" : "Enviar enlace de acceso"}
            </button>
            {error && (
              <p role="alert" className="text-[13px] text-[#FF8A80]">
                {error}
              </p>
            )}
          </form>
        ) : (
          <div role="status" className="flex flex-col gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-superficie-oscura text-verde">
              <MailCheck size={24} />
            </span>
            <h2 className={TITULO}>
              Revisa
              <br />
              tu correo
            </h2>
            <p className={TEXTO}>
              Abre el enlace desde este móvil para entrar.
            </p>
            <button
              type="button"
              onClick={() => setPaso("email")}
              className="h-12 font-semibold"
            >
              Usar otro email
            </button>
          </div>
        )}
        <div className="flex items-start gap-3 rounded-[10px] border border-white/[0.08] bg-superficie-oscura p-4">
          <Info size={18} className="mt-0.5 shrink-0 text-gris" />
          <span className="text-[13px] leading-normal text-[#B4B8BC]">
            Si entras con Google o Apple usando otro email, no encontraremos tu
            invitación. Escríbenos y lo unimos.
          </span>
        </div>
      </div>
    );
  }

  return (
    <>
      {portada}
      <div className="flex flex-col gap-3 px-6 pt-2">
        {avisoEnlace}
        <p className={`${TEXTO} mb-2`}>
          Entra con la cuenta del email en el que recibiste tu invitación.
        </p>
        <button
          type="button"
          onClick={() => setAviso("Apple")}
          className={BOTON_BLANCO}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.2.8c1.3 0 2.1-1.2 2.9-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-.9-2.4-3.9zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z" />
          </svg>
          Continuar con Apple
        </button>
        <button
          type="button"
          onClick={() => setAviso("Google")}
          className={BOTON_BORDE}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"
            />
            <path
              fill="#34A853"
              d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.7H2.1v2.8A11 11 0 0 0 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.7 14c-.2-.7-.4-1.3-.4-2s.1-1.4.4-2V7.2H2.1a11 11 0 0 0 0 9.6z"
            />
            <path
              fill="#EA4335"
              d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.1 7.2L5.7 10c.9-2.7 3.4-4.6 6.3-4.6z"
            />
          </svg>
          Continuar con Google
        </button>
        {aviso && (
          <p
            role="status"
            className="rounded-[10px] border border-white/10 bg-superficie-oscura p-3 text-center text-[13px] text-[#B4B8BC]"
          >
            El acceso con {aviso} estará disponible muy pronto. Mientras tanto,
            entra con tu email.
          </p>
        )}
        <button
          type="button"
          onClick={() => setPaso("email")}
          className="flex h-12 items-center justify-center font-semibold"
        >
          Continuar con email
        </button>
        <div className="mt-3.5 flex flex-col items-center gap-1 border-t border-white/10 pt-[18px] text-center">
          <span className="text-[13px] text-gris">¿Aún no eres miembro?</span>
          <a
            href="/admision"
            className="flex min-h-8 items-center text-sm font-semibold text-verde"
          >
            Solicita tu admisión en 6to6motor.com
          </a>
        </div>
      </div>
    </>
  );
}
