"use client";

import { useOptimistic, useTransition } from "react";
import { cambiarAviso } from "./acciones";

export function Interruptor({ campo, valor, etiqueta }: { campo: "notif_push" | "notif_whatsapp" | "acepta_marketing"; valor: boolean; etiqueta: string }) {
  const [activo, setActivo] = useOptimistic(valor);
  const [, empezar] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      onClick={() =>
        empezar(async () => {
          setActivo(!activo);
          await cambiarAviso(campo, !activo);
        })
      }
      className={`flex h-8 w-[52px] shrink-0 rounded-full p-[3px] ${activo ? "justify-end bg-verde" : "justify-start bg-white/20"}`}
    >
      <span className="h-[26px] w-[26px] rounded-full bg-blanco" />
    </button>
  );
}
