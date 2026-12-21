"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";

const REDES = ["instagram", "youtube", "tiktok"];
const t = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

// Publicaciones que salen en la app (Inicio y Club → En redes). YouTube se rellena solo con el canal.
export async function anadirPublicacion(f: FormData) {
  await exigirEquipo();
  const red = t(f, "red") ?? "";
  const url = t(f, "url");
  if (!REDES.includes(red) || !url || !/^https:\/\//.test(url)) return;
  const supabase = await crearClienteServidor();
  await supabase.from("publicaciones_redes").upsert({ red, url, imagen_url: t(f, "imagen_url"), titulo: t(f, "titulo"), publicada_en: new Date().toISOString() }, { onConflict: "url" });
  revalidatePath("/admin/redes");
  revalidatePath("/app", "layout");
}

export async function borrarPublicacion(f: FormData) {
  await exigirEquipo();
  const id = t(f, "id");
  if (id) {
    const supabase = await crearClienteServidor();
    await supabase.from("publicaciones_redes").delete().eq("id", id);
  }
  revalidatePath("/admin/redes");
  revalidatePath("/app", "layout");
}
