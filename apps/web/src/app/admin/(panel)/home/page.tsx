import { crearClienteServidor } from "@/lib/supabase/server";
import { HOME_VACIA, type AjustesHome } from "@/lib/home";
import { fechaCorta } from "@/lib/fechas";
import { FormularioHome } from "./formulario";

export default async function HomeAdmin() {
  const supabase = await crearClienteServidor();
  const [{ data: pagina }, { data: eventos }] = await Promise.all([
    supabase.from("paginas").select("bloques").eq("slug", "home").maybeSingle(),
    supabase.from("eventos").select("id, titulo, fecha_inicio, fecha_fin, publicado").order("fecha_inicio", { ascending: false }),
  ]);
  const b = (pagina?.bloques && !Array.isArray(pagina.bloques) ? pagina.bloques : {}) as Partial<AjustesHome>;
  const ajustes: AjustesHome = { ...HOME_VACIA, ...b, hero: { ...HOME_VACIA.hero, ...(b.hero ?? {}) }, tv: b.tv ?? {} };
  const ahora = Date.now();
  const lista = (eventos ?? []).map((e) => ({
    id: e.id,
    etiqueta: `${e.titulo} · ${fechaCorta(e.fecha_inicio)}${e.publicado ? "" : " (borrador)"}`,
    pasado: new Date(e.fecha_fin ?? e.fecha_inicio).getTime() < ahora,
  }));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="titulo text-2xl">Home</h1>
        <p className="text-gris-oscuro">
          El contenido de la portada de la web. Los cambios se ven en cuanto guardas.{" "}
          <a href="/" target="_blank" className="font-semibold text-verde-texto underline">Ver la Home</a>
        </p>
      </div>
      <FormularioHome ajustes={ajustes} eventos={lista} />
    </div>
  );
}
