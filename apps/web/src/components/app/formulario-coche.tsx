"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, X } from "lucide-react";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { SelectorCoche } from "@/components/web/selector-coche";
import { BOTON_BLANCO, CAJA, CAMPO, ROTULO } from "./estilos";

export type CocheEditable = {
  id: string;
  marca: string;
  modelo: string;
  anio: number | null;
  color: string | null;
  principal: boolean;
  en_venta: boolean;
  matricula: string | null;
  fotos: { id: string; storage_path: string; url: string | null }[];
};

const MAX_FOTOS = 5;

// Reduce la foto del móvil (a menudo 4–8 MB) a 2000 px de lado mayor antes de subirla.
async function reducir(archivo: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(archivo);
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(bmp.width * k);
    lienzo.height = Math.round(bmp.height * k);
    lienzo.getContext("2d")!.drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
    return await new Promise((ok) => lienzo.toBlob((b) => ok(b ?? archivo), "image/jpeg", 0.85));
  } catch {
    return archivo;
  }
}

export function FormularioCoche({
  perfilId,
  coche,
  volver,
  primero = false,
}: {
  perfilId: string;
  coche?: CocheEditable;
  volver: string;
  primero?: boolean;
}) {
  const router = useRouter();
  const [principal, setPrincipal] = useState(coche?.principal ?? primero);
  const [enVenta, setEnVenta] = useState(coche?.en_venta ?? false);
  const [existentes, setExistentes] = useState(coche?.fotos ?? []);
  const [nuevas, setNuevas] = useState<{ archivo: File; vista: string }[]>([]);
  const [error, setError] = useState("");
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const [pendiente, empezar] = useTransition();
  const entrada = useRef<HTMLInputElement>(null);
  const borradas = useRef<{ id: string; storage_path: string }[]>([]);

  useEffect(() => () => nuevas.forEach((n) => URL.revokeObjectURL(n.vista)), [nuevas]);

  const total = existentes.length + nuevas.length;

  function anadir(lista: FileList | null) {
    if (!lista) return;
    const libres = MAX_FOTOS - total;
    const elegidas = Array.from(lista).filter((f) => f.type.startsWith("image/")).slice(0, libres);
    setNuevas((n) => [...n, ...elegidas.map((archivo) => ({ archivo, vista: URL.createObjectURL(archivo) }))]);
    if (entrada.current) entrada.current.value = "";
  }

  function guardar(datos: FormData) {
    empezar(async () => {
      setError("");
      const supabase = crearClienteNavegador();
      const t = (k: string) => String(datos.get(k) ?? "").trim();
      const fila = {
        marca: t("marca"),
        modelo: t("modelo"),
        anio: t("anio") ? Number(t("anio")) : null,
        color: t("color") || null,
        en_venta: enVenta,
      };
      if (!fila.marca || !fila.modelo) return setError("Elige la marca y el modelo.");

      let id = coche?.id;
      if (id) {
        const { error } = await supabase.from("coches").update(fila).eq("id", id);
        if (error) return setError("No se ha podido guardar el coche.");
      } else {
        const { data, error } = await supabase
          .from("coches")
          .insert({ ...fila, perfil_id: perfilId, principal: false })
          .select("id")
          .single();
        if (error || !data) return setError("No se ha podido guardar el coche.");
        id = data.id as string;
      }

      await supabase.from("coches_privado").upsert({ coche_id: id, matricula: t("matricula").toUpperCase() || null });

      // Fotos quitadas
      if (borradas.current.length) {
        await supabase.from("coche_fotos").delete().in("id", borradas.current.map((b) => b.id));
        await supabase.storage.from("garaje").remove(borradas.current.map((b) => b.storage_path));
      }
      // Orden: las que se quedan primero, luego las nuevas (la primera es la portada)
      for (const [i, f] of existentes.entries()) await supabase.from("coche_fotos").update({ orden: i }).eq("id", f.id);
      for (const [i, n] of nuevas.entries()) {
        const ruta = `${perfilId}/${id}/${crypto.randomUUID()}.jpg`;
        const { error: e1 } = await supabase.storage.from("garaje").upload(ruta, await reducir(n.archivo), { contentType: "image/jpeg" });
        if (e1) return setError("Alguna foto no se ha podido subir. Inténtalo de nuevo.");
        await supabase.from("coche_fotos").insert({ coche_id: id, storage_path: ruta, orden: existentes.length + i });
      }

      if (principal && !coche?.principal) await supabase.rpc("hacer_principal", { p_coche: id });
      if (!principal && coche?.principal) await supabase.from("coches").update({ principal: false }).eq("id", id);

      router.push(volver);
      router.refresh();
    });
  }

  function borrarCoche() {
    if (!coche || !confirmarBorrado) return;
    empezar(async () => {
      const supabase = crearClienteNavegador();
      const rutas = coche.fotos.map((f) => f.storage_path);
      const { error } = await supabase.from("coches").delete().eq("id", coche.id);
      if (error) return setError("No se ha podido borrar el coche.");
      if (rutas.length) await supabase.storage.from("garaje").remove(rutas);
      router.push(volver);
      router.refresh();
    });
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        guardar(new FormData(e.currentTarget));
      }}
      className="flex flex-col gap-[22px]"
    >
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-medium text-[#B4B8BC]">Fotos · hasta {MAX_FOTOS}</span>
        {total < MAX_FOTOS && (
          <label className="relative flex aspect-[16/10] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-dashed border-white/30 bg-superficie-oscura">
            <input ref={entrada} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => anadir(e.target.files)} />
            <Camera size={28} />
            <span className="text-[15px] font-semibold">Hacer foto o subir</span>
            <span className="text-xs text-[#8A9096]">La primera será la portada</span>
          </label>
        )}
        {total > 0 && (
          <ul className="m-0 grid list-none grid-cols-5 gap-2 p-0">
            {existentes.map((f) => (
              <li key={f.id} className="relative aspect-square overflow-hidden rounded-[5px] bg-[#2A2C2F]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {f.url && <img src={f.url} alt="" className="h-full w-full object-cover" />}
                <button
                  type="button"
                  aria-label="Quitar foto"
                  onClick={() => {
                    borradas.current.push(f);
                    setExistentes((l) => l.filter((x) => x.id !== f.id));
                  }}
                  className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-negro/70"
                >
                  <X size={14} />
                </button>
              </li>
            ))}
            {nuevas.map((n, i) => (
              <li key={n.vista} className="relative aspect-square overflow-hidden rounded-[5px] bg-[#2A2C2F]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={n.vista} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  aria-label="Quitar foto"
                  onClick={() => setNuevas((l) => l.filter((_, j) => j !== i))}
                  className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-negro/70"
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <SelectorCoche
        campo={CAMPO}
        columnas="grid-cols-1"
        etiqueta={ROTULO}
        inicial={coche ? { marca: coche.marca, modelo: coche.modelo, anio: coche.anio } : undefined}
      />
      <label className={ROTULO}>
        Color
        <input name="color" defaultValue={coche?.color ?? ""} placeholder="Gris Ártico" className={CAMPO} />
      </label>
      <label className={ROTULO}>
        Matrícula · opcional
        <input name="matricula" defaultValue={coche?.matricula ?? ""} placeholder="Solo para accesos a circuitos" autoCapitalize="characters" className={CAMPO} />
        <span className="text-xs font-normal text-[#8A9096]">Privada. Solo la ve la organización.</span>
      </label>

      <div className={`${CAJA} flex items-center justify-between gap-3 px-4 py-3.5`}>
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-semibold">Coche principal</span>
          <span className="text-xs text-gris">Aparece en tu carnet y se preselecciona al inscribirte</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={principal}
          aria-label="Coche principal"
          onClick={() => setPrincipal((v) => !v)}
          className={`flex h-8 w-[52px] shrink-0 rounded-full p-[3px] ${principal ? "justify-end bg-verde" : "justify-start bg-white/20"}`}
        >
          <span className="h-[26px] w-[26px] rounded-full bg-blanco" />
        </button>
      </div>

      <div className={`${CAJA} flex items-center justify-between gap-3 px-4 py-3.5`}>
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-semibold">En venta</span>
          <span className="text-xs text-gris">Se verá la etiqueta &ldquo;En venta&rdquo; en Coches y en tu perfil</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={enVenta}
          aria-label="En venta"
          onClick={() => setEnVenta((v) => !v)}
          className={`flex h-8 w-[52px] shrink-0 rounded-full p-[3px] ${enVenta ? "justify-end bg-verde" : "justify-start bg-white/20"}`}
        >
          <span className="h-[26px] w-[26px] rounded-full bg-blanco" />
        </button>
      </div>

      {error && (
        <p role="alert" className="m-0 text-[13px] text-[#FF8A80]">
          {error}
        </p>
      )}
      <button type="submit" disabled={pendiente} className={BOTON_BLANCO}>
        {pendiente ? "Guardando…" : coche ? "Guardar cambios" : "Guardar en mi garaje"}
      </button>
      {coche &&
        (confirmarBorrado ? (
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="text-[13px] text-[#B4B8BC]">Se borrarán el coche y sus fotos.</span>
            <div className="flex gap-4">
              <button type="button" onClick={borrarCoche} disabled={pendiente} className="h-11 font-semibold text-[#FF8A80]">
                Sí, borrar
              </button>
              <button type="button" onClick={() => setConfirmarBorrado(false)} className="h-11 font-semibold">
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmarBorrado(true)} className="h-11 text-sm font-semibold text-gris">
            Quitar este coche del garaje
          </button>
        ))}
    </form>
  );
}
