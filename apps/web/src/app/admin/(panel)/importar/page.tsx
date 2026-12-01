import { Importador } from "./importador";

export default function Importar() {
  const configurado = Boolean(process.env.WIX_API_KEY && process.env.WIX_SITE_ID);
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="titulo text-4xl">Importar desde Wix</h1>
        <p className="text-gris-oscuro">
          Copia los artículos del blog de Wix a Sixter News, con su fecha, categoría, portada, texto e imágenes. Las imágenes se guardan en nuestro
          almacén. Se puede repetir: los artículos ya importados se actualizan, no se duplican.
        </p>
      </div>
      {configurado ? (
        <Importador />
      ) : (
        <p className="border border-linea bg-superficie p-4">
          Falta configurar la conexión con Wix: añade <strong>WIX_API_KEY</strong> y <strong>WIX_SITE_ID</strong> en Vercel → Settings → Environment
          Variables y vuelve a publicar.
        </p>
      )}
    </div>
  );
}
