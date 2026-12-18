"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/server";

// Datos fiscales para la factura de la Membership Anual (persona o empresa).
// La regla de quién puede escribirlos vive en Supabase (RLS: cada uno los suyos).
export async function guardarFiscal(datos: FormData): Promise<{ error?: string }> {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Tu sesión ha caducado. Vuelve a entrar." };
  const t = (k: string) => String(datos.get(k) ?? "").trim();
  const tipo = t("tipo") === "empresa" ? "empresa" : "persona";
  const fila = {
    perfil_id: user.id,
    tipo,
    nombre_fiscal: t("nombre_fiscal"),
    nif: t("nif").toUpperCase(),
    direccion: t("direccion"),
    codigo_postal: t("codigo_postal"),
    ciudad: t("ciudad"),
    provincia: t("provincia") || null,
    pais: t("pais") || "ES",
    predeterminado: true,
  };
  if (!fila.nombre_fiscal || !fila.nif || !fila.direccion || !fila.codigo_postal || !fila.ciudad)
    return { error: "Completa todos los datos de facturación." };
  const id = t("id");
  const { error } = id
    ? await supabase.from("datos_facturacion").update(fila).eq("id", id)
    : await supabase.from("datos_facturacion").insert(fila);
  if (error) return { error: "No se han podido guardar los datos. Inténtalo de nuevo." };
  revalidatePath("/app/estado");
  return {};
}
