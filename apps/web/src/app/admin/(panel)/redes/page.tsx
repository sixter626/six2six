import { crearClienteServidor } from "@/lib/supabase/server";
import { Tarjeta } from "@/components/admin/tarjeta";
import { SubirImagen } from "@/components/admin/subir-imagen";
import { anadirPublicacion, borrarPublicacion } from "./acciones";

const REDES: Record<string, string> = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" };
const CAMPO = "h-9 w-full border border-linea bg-blanco px-3 text-[13px] outline-none focus:border-negro";
const ETIQ = "flex flex-col gap-1.5 text-[13px] font-semibold";

export default async function RedesAdmin() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.from("publicaciones_redes").select("id, red, url, imagen_url, titulo, publicada_en").order("publicada_en", { ascending: false });
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="titulo text-2xl">Redes</h1>
        <p className="text-gris-oscuro">
          Las publicaciones que se ven en la app (Inicio y Club → En redes). Los vídeos de YouTube salen solos, del canal 6to6TV. Instagram y TikTok se añaden aquí mientras no
          conectemos sus cuentas.
        </p>
      </div>
      <form action={anadirPublicacion} className="max-w-3xl">
        <Tarjeta titulo="Añadir publicación">
          <div className="grid gap-4 md:grid-cols-2">
            <label className={ETIQ}>
              Red
              <select name="red" defaultValue="instagram" className={CAMPO}>
                {Object.entries(REDES).map(([k, l]) => (
                  <option key={k} value={k}>{l}</option>
                ))}
              </select>
            </label>
            <label className={ETIQ}>
              Enlace a la publicación *
              <input name="url" type="url" required placeholder="https://www.instagram.com/p/…" className={CAMPO} />
            </label>
            <label className={`${ETIQ} md:col-span-2`}>
              Texto (opcional)
              <input name="titulo" className={CAMPO} />
            </label>
          </div>
          <SubirImagen nombre="imagen_url" etiqueta="Imagen (la portada del post o del vídeo)" carpeta="redes" proporcion="1 / 1" />
          <button className="self-start rounded-full bg-verde px-5 py-2 font-bold text-blanco">Añadir</button>
        </Tarjeta>
      </form>
      {error && <p role="alert">No se pudieron cargar: {error.message}</p>}
      <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {(data ?? []).map((p) => (
          <li key={p.id} className="tarjeta flex flex-col gap-2 !p-3">
            <a href={p.url} target="_blank" rel="noopener" className="block aspect-square overflow-hidden bg-superficie">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.imagen_url && <img src={p.imagen_url} alt="" className="h-full w-full object-cover" />}
            </a>
            <span className="text-xs font-bold text-gris-oscuro">{REDES[p.red] ?? p.red}</span>
            {p.titulo && <span className="line-clamp-2 text-[13px]">{p.titulo}</span>}
            <form action={borrarPublicacion}>
              <input type="hidden" name="id" value={p.id} />
              <button className="text-[13px] font-semibold text-gris-oscuro hover:text-red-700">Quitar</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
