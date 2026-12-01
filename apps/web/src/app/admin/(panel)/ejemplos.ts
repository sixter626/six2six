"use server";

import { revalidatePath, updateTag } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";
import { exigirEquipo } from "@/lib/equipo";
import { EVENTOS_EJEMPLO, POSTS_EJEMPLO, SPONSORS_EJEMPLO } from "@/lib/ejemplos";

function refrescar() {
  updateTag("eventos");
  updateTag("posts");
  updateTag("sponsors");
  revalidatePath("/admin", "layout");
}

export async function cargarEjemplos() {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") return;
  const supabase = await crearClienteServidor();

  await supabase
    .from("eventos")
    .upsert(EVENTOS_EJEMPLO.map((e) => ({ ...e, publicado: true, visible_en_web: true, ejemplo: true })), {
      onConflict: "slug",
      ignoreDuplicates: true,
    });
  const { data: evs } = await supabase.from("eventos").select("id, slug");
  const idDe = new Map((evs ?? []).map((e) => [e.slug, e.id]));

  await supabase.from("posts").upsert(
    POSTS_EJEMPLO.map(({ evento_slug, ...p }) => ({
      ...p,
      autor_nombre: "Equipo SIX2SIX",
      evento_id: evento_slug ? idDe.get(evento_slug) ?? null : null,
      ejemplo: true,
    })),
    { onConflict: "slug", ignoreDuplicates: true },
  );

  const { data: existentes } = await supabase.from("patrocinadores").select("nombre");
  const ya = new Set((existentes ?? []).map((s) => s.nombre));
  const nuevos = SPONSORS_EJEMPLO.filter((s) => !ya.has(s.nombre)).map((s) => ({ ...s, ejemplo: true }));
  if (nuevos.length) await supabase.from("patrocinadores").insert(nuevos);
  refrescar();
}

export async function borrarEjemplos() {
  const yo = await exigirEquipo();
  if (yo.rol !== "admin") return;
  const supabase = await crearClienteServidor();
  await supabase.from("posts").delete().eq("ejemplo", true);
  await supabase.from("eventos").delete().eq("ejemplo", true);
  await supabase.from("patrocinadores").delete().eq("ejemplo", true);
  refrescar();
}
