"use client";

import { useState } from "react";
import { importarFila, leerHoja, terminarImportacion, type FilaRevisada } from "./acciones";
import { BARRA_GUARDAR, Tarjeta } from "@/components/admin/tarjeta";

type Resultado = { ok: boolean; mensaje: string };

export function ImportadorEventos() {
  const [filas, setFilas] = useState<FilaRevisada[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [resultados, setResultados] = useState<Record<number, Resultado>>({});
  const [importando, setImportando] = useState(false);
  const [hecho, setHecho] = useState(false);

  async function revisar(f: FormData) {
    setLeyendo(true);
    setError(null);
    setResultados({});
    setHecho(false);
    const r = await leerHoja(f);
    setLeyendo(false);
    if (r.error) setError(r.error);
    setFilas(r.filas ?? null);
  }

  async function importar() {
    if (!filas) return;
    setImportando(true);
    for (const fila of filas) {
      if (resultados[fila.fila]?.ok) continue;
      let r: Resultado;
      try {
        r = await importarFila(fila);
      } catch (e) {
        r = { ok: false, mensaje: e instanceof Error ? e.message : "Error" };
      }
      setResultados((x) => ({ ...x, [fila.fila]: r }));
    }
    await terminarImportacion();
    setImportando(false);
    setHecho(true);
  }

  const hechas = Object.values(resultados).filter((r) => r.ok).length;
  const fallidas = Object.values(resultados).filter((r) => !r.ok).length;
  const conAvisos = filas?.filter((f) => f.avisos.length).length ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <Tarjeta titulo="2. Sube la hoja revisada" ayuda="Primero se revisa y verás los avisos de cada fila. No se guarda nada hasta que pulses Importar.">
        <form action={revisar} className="flex flex-wrap items-center gap-3">
          <input type="file" name="hoja" accept=".xlsx" required className="text-[13px]" />
          <button disabled={leyendo} className="rounded-full border border-negro px-4 py-2 font-semibold disabled:opacity-50">
            {leyendo ? "Revisando…" : "Revisar hoja"}
          </button>
        </form>
        {error && <p role="alert" className="font-semibold text-red-700">{error}</p>}
      </Tarjeta>

      {filas && (
        <Tarjeta
          titulo={`3. Revisión: ${filas.length} eventos`}
          ayuda={conAvisos ? `${conAvisos} filas tienen avisos (en rojo). Puedes importar igualmente o corregir la hoja y volver a subirla.` : "Todo correcto."}
          sinRelleno
        >
          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead className="sticky top-0 bg-superficie text-xs font-bold tracking-widest text-gris-oscuro uppercase">
                <tr>
                  <th className="py-2 pl-5 pr-3">Evento</th>
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Tipo</th>
                  <th className="py-2 pr-3">Crónica</th>
                  <th className="py-2 pr-5">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => {
                  const r = resultados[f.fila];
                  return (
                    <tr key={f.fila} className="border-b border-linea align-top last:border-0">
                      <td className="py-2 pl-5 pr-3">
                        <span className="font-semibold">{f.titulo || "—"}</span>
                        {f.avisos.map((a) => (
                          <span key={a} className="block text-red-700">{a}</span>
                        ))}
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap">{f.fecha_inicio}</td>
                      <td className="py-2 pr-3">{f.tipo}</td>
                      <td className="py-2 pr-3">{f.cronica ? "Sí" : "—"}</td>
                      <td className="py-2 pr-5">
                        {r ? <span className={r.ok ? "text-verde-texto" : "text-red-700"}>{r.ok ? `✓ ${r.mensaje}` : r.mensaje}</span> : f.publicar ? "Publicar" : "Borrador"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Tarjeta>
      )}

      {filas && (
        <div className={BARRA_GUARDAR}>
          <button onClick={importar} disabled={importando} className="rounded-full bg-verde px-5 py-2 font-bold text-blanco disabled:opacity-50">
            {importando ? `Importando… ${hechas + fallidas} de ${filas.length}` : hecho ? "Reintentar las que fallaron" : `Importar ${filas.length} eventos`}
          </button>
          {hecho && (
            <p role="status" className="font-semibold">
              {hechas} importados{fallidas ? `, ${fallidas} con error` : ""}. Ya están en Panel → Eventos.
            </p>
          )}
          {importando && <p className="text-gris-oscuro">No cierres esta pestaña hasta que termine.</p>}
        </div>
      )}
    </div>
  );
}
