import { exigirEquipo } from "@/lib/equipo";
import { cabeceras } from "@/lib/wix";

// Diagnóstico: qué colecciones de datos tiene la web de Wix y cómo es un elemento de cada una.
export default async function WixDatos({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  await exigirEquipo();
  const { c } = await searchParams;
  let salida: unknown;
  try {
    if (!c) {
      const r = await fetch("https://www.wixapis.com/wix-data/v2/collections?paging.limit=100", { headers: cabeceras(), cache: "no-store" });
      const j = await r.json();
      salida = {
        estado: r.status,
        colecciones: (j.collections ?? []).map((x: { id: string; displayName?: string; collectionType?: string; fields?: { key: string; type: string }[] }) => ({
          id: x.id,
          nombre: x.displayName,
          tipo: x.collectionType,
          campos: (x.fields ?? []).map((f) => `${f.key}:${f.type}`).join(", "),
        })),
        error: j.message,
      };
    } else {
      const r = await fetch("https://www.wixapis.com/wix-data/v2/items/query", {
        method: "POST",
        headers: { ...cabeceras(), "Content-Type": "application/json" },
        body: JSON.stringify({ dataCollectionId: c, query: { paging: { limit: 2 } }, returnTotalCount: true }),
        cache: "no-store",
      });
      const j = await r.json();
      salida = { estado: r.status, total: j.pagingMetadata?.total, items: j.dataItems, error: j.message };
    }
  } catch (e) {
    salida = { error: String(e) };
  }
  return <pre className="tarjeta overflow-auto text-xs whitespace-pre-wrap">{JSON.stringify(salida, null, 2)}</pre>;
}
