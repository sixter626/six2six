"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Mientras Stripe confirma el pago, vuelve a mirar cada 3 segundos.
export function Recargar() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
