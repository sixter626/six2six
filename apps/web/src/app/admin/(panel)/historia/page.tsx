import { crearClienteServidor } from "@/lib/supabase/server";
import { CAPITULOS_INICIALES } from "@/lib/historia";
import { CIFRAS_INICIALES } from "@/app/historia/capitulos";
import { FormularioHistoria } from "./formulario";

export default async function HistoriaAdmin() {
  const supabase = await crearClienteServidor();
  const [{ data: caps }, { data: cifras }] = await Promise.all([
    supabase.from("historia_capitulos").select("anio, titulo, texto, hitos, foto_url, destacado").order("orden"),
    supabase.from("historia_cifras").select("valor, etiqueta").order("orden"),
  ]);
  const sinGuardar = !caps?.length;
  const capitulos = (sinGuardar
    ? CAPITULOS_INICIALES.map((c) => ({ anio: c.anio, titulo: c.titulo, texto: c.texto, hitos: c.hitos, foto_url: c.foto, destacado: c.destacado }))
    : caps
  ).map((c) => ({
    anio: c.anio,
    titulo: c.titulo,
    texto: c.texto ?? "",
    hitos: (c.hitos ?? []).join(", "),
    foto: c.foto_url ?? "",
    destacado: c.destacado ? "si" : "",
  }));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="titulo text-2xl">Historia</h1>
        <p className="text-gris-oscuro">
          Los capítulos de la página Historia. Arrástralos para cambiar el orden. Los cambios se ven en cuanto guardas.{" "}
          <a href="/historia" target="_blank" className="font-semibold text-verde-texto underline">Ver la página</a>
        </p>
        {sinGuardar && (
          <p className="mt-2 text-[13px] text-gris-oscuro">
            Aún no se ha guardado nunca: esto es el contenido actual de la web. Al guardar por primera vez, las fotos que vienen de Wix se copian a vuestro almacenamiento.
          </p>
        )}
      </div>
      <FormularioHistoria capitulos={capitulos} cifras={(cifras?.length ? cifras : CIFRAS_INICIALES).map((c) => ({ valor: c.valor, etiqueta: c.etiqueta }))} />
    </div>
  );
}
