import { Tarjeta } from "@/components/admin/tarjeta";
import { ImportadorEventos } from "./importador";

export default function EventosPasados() {
  return (
    <div className="flex max-w-5xl flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="titulo text-2xl">Eventos pasados</h1>
        <p className="text-gris-oscuro">Subida en bloque de los eventos de estos 20 años, con su galería, foto destacada, crónica y vídeo.</p>
      </div>
      <Tarjeta
        titulo="1. Descarga la hoja prellenada"
        ayuda="Sale de las 162 galerías de Wix: título, fecha, tipo probable, foto destacada, número de fotos y la crónica que creemos que le corresponde. Revísala en Excel o Google Sheets: corrige fechas y tipos, añade lugar, resumen o vídeo, y marca “no” en Publicar los que no quieras mostrar todavía."
      >
        <a href="/admin/importar/eventos-pasados/hoja" className="self-start rounded-full bg-negro px-5 py-2 font-bold text-blanco">
          Descargar hoja (Excel)
        </a>
        <p className="text-gris-oscuro">
          No cambies la columna “ID Wix” ni los títulos de la primera fila: sirven para saber a qué galería pertenece cada fila. Si subes la hoja otra vez, los eventos se actualizan, no se duplican.
        </p>
      </Tarjeta>
      <ImportadorEventos />
    </div>
  );
}
