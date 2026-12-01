import { HomeEscritorio } from "@/vistas/home-escritorio";
import { HomeMovil } from "@/vistas/home-movil";
import { eventosWeb, etiquetaTipo, type Evento } from "@/lib/eventos";
import { postsWeb, sponsorsWeb, CATEGORIAS } from "@/lib/contenido";
import { fechaEvento, mesEvento } from "@/lib/fechas";

const DIA = 86400000;
const dias = (e: Evento) =>
  e.fecha_fin ? Math.max(1, Math.round((new Date(e.fecha_fin).getTime() - new Date(e.fecha_inicio).getTime()) / DIA) + 1) : 1;
const anio = (iso: string) => new Date(iso).getFullYear();
const imagenDe = (e: Evento) => (e.hero_tipo === "imagen" ? e.hero_url : null) ?? e.poster_url;

export default async function Home() {
  const [{ proximos, pasados }, posts, sponsors] = await Promise.all([eventosWeb(), postsWeb(), sponsorsWeb()]);
  const tours = proximos.filter((e) => e.tipo === "tour");
  const rutas = proximos.filter((e) => e.tipo !== "tour");
  const h = tours[0] ?? proximos[0];
  const europeTour = proximos.find((e) => e.serie === "europe-tour");
  const main = sponsors.find((s) => s.nivel === "main");
  const otros = sponsors.filter((s) => s.nivel !== "main").map((s) => ({ nombre: s.nombre, logo: s.logo_url }));
  const [reciente, ...masRecientes] = pasados;

  const d = {
    verde: "#00904F",
    overlay: 0.6,
    hrefEuropeTour: europeTour ? `/eventos/${europeTour.slug}` : "/eventos?tipo=tour",
    hero: h
      ? {
          etiqueta: h.serie === "europe-tour" ? "EUROPE TOUR" : etiquetaTipo(h.tipo).toUpperCase(),
          meta: `${mesEvento(h.fecha_inicio)} · Plazas limitadas`,
          titulo: h.titulo,
          texto: h.resumen ?? h.subtitulo ?? "",
          imagen: imagenDe(h),
          video: h.hero_tipo === "video" ? h.hero_url : null,
          href: `/eventos/${h.slug}`,
        }
      : { etiqueta: "SIX2SIX", meta: "", titulo: "Conducir los mejores coches", texto: "", imagen: null, video: null, href: "/eventos" },
    main: { nombre: main?.nombre ?? "[LOGO MAIN SPONSOR]", logo: main?.logo_url ?? null },
    logos: otros,
    logosMarquesina: [...otros, ...otros],
    tours: tours.map((e) => ({
      dias: `${dias(e)} DÍAS`,
      titulo: e.titulo,
      meta: `${fechaEvento(e.fecha_inicio, e.fecha_fin)} · ${e.serie === "europe-tour" ? "Varios países" : "Tour"}`,
      href: `/eventos/${e.slug}`,
      poster: e.poster_url,
    })),
    rutas: rutas.map((e) => ({
      fecha: fechaEvento(e.fecha_inicio).replace(/ \d{4}$/, ""),
      titulo: e.titulo,
      meta: `${etiquetaTipo(e.tipo)}${dias(e) === 1 && e.tipo === "ruta" ? " · 1 día" : ""}`,
      href: `/eventos/${e.slug}`,
      poster: e.poster_url,
    })),
    destacado: reciente
      ? { titulo: reciente.titulo, meta: `${anio(reciente.fecha_inicio)} · Ver evento`, foto: imagenDe(reciente) }
      : { titulo: "", meta: "", foto: null },
    galerias: masRecientes.slice(0, 4).map((e) => ({ titulo: e.titulo, meta: `${anio(e.fecha_inicio)}`, href: `/eventos/${e.slug}` })),
    news: posts.slice(0, 4).map((p) => ({
      cat: (CATEGORIAS[p.categoria] ?? "").toUpperCase(),
      titulo: p.titulo,
      fecha: fechaEvento(p.publicado_en),
      href: `/news/${p.slug}`,
      foto: p.portada_url,
    })),
    productos: [
      { nombre: "[PRODUCTO 1]", nuevo: true },
      { nombre: "[PRODUCTO 2]", nuevo: false },
      { nombre: "[PRODUCTO 3]", nuevo: false },
      { nombre: "[PRODUCTO 4]", nuevo: true },
    ],
    cifras: [
      { valor: "20", label: "años desde 2006" },
      { valor: "+4.500", label: "Sixters en la comunidad" },
      { valor: "+200", label: "rutas, trackdays y tours" },
      { valor: "+75K", label: "seguidores en Instagram" },
    ],
  };

  return (
    <>
      <div className="hidden md:block">
        <HomeEscritorio d={d} />
      </div>
      <div className="md:hidden">
        <HomeMovil d={d} />
      </div>
    </>
  );
}
