"use client";

import { useEffect } from "react";

// Menú móvil: Europe Tour y Sobre 6to6 se abren y se recogen al pulsar su título.
export function MenuDesplegables() {
  useEffect(() => {
    const botones = [...document.querySelectorAll<HTMLButtonElement>('nav[aria-label="Principal"] button[aria-expanded]')];
    const poner = (b: HTMLButtonElement, abierto: boolean) => {
      b.setAttribute("aria-expanded", String(abierto));
      const lista = b.nextElementSibling as HTMLElement | null;
      if (lista) lista.style.display = abierto ? "flex" : "none";
      const flecha = b.querySelector("svg");
      if (flecha) {
        flecha.style.transition = "transform .2s";
        flecha.style.transform = abierto ? "" : "rotate(180deg)";
      }
      if (b.parentElement) b.parentElement.style.paddingBottom = abierto ? "12px" : "0";
    };
    const alPulsar = (e: Event) => {
      const b = e.currentTarget as HTMLButtonElement;
      poner(b, b.getAttribute("aria-expanded") !== "true");
    };
    botones.forEach((b) => b.addEventListener("click", alPulsar));
    return () => botones.forEach((b) => b.removeEventListener("click", alPulsar));
  }, []);
  return null;
}
