import { HomeEscritorio } from "@/vistas/home-escritorio";
import { HomeMovil } from "@/vistas/home-movil";
import { eventosWeb, etiquetaTipo, type Evento } from "@/lib/eventos";
import { postsWeb, sponsorsWeb, CATEGORIAS } from "@/lib/contenido";
import { fechaEvento, mesEvento } from "@/lib/fechas";
import { ajustesHome, colorCapa } from "@/lib/home";
import { HomeEscritorioOscura } from "@/vistas/home-escritorio-oscura";
import { HomeMovilOscura } from "@/vistas/home-movil-oscura";
import { VideosYouTube } from "@/components/web/videos-youtube";
import { postsInstagram } from "@/lib/instagram";

const DIA = 86400000;
const dias = (e: Evento) =>
  e.fecha_fin ? Math.max(1, Math.round((new Date(e.fecha_fin).getTime() - new Date(e.fecha_inicio).getTime()) / DIA) + 1) : 1;
const anio = (iso: string) => new Date(iso).getFullYear();
const imagenDe = (e: Evento) => (e.hero_tipo === "imagen" ? e.hero_url : null) ?? e.poster_url;

export default async function Home() {
  const [{ proximos, pasados }, posts, sponsors, ajustes] = await Promise.all([eventosWeb(), postsWeb(), sponsorsWeb(), ajustesHome()]);
  const instagram = await postsInstagram(ajustes.instagram);
  const perfilIg = "https://www.instagram.com/6to6motor/";
  const tours = proximos.filter((e) => e.tipo === "tour");
  const rutas = proximos.filter((e) => e.tipo !== "tour");
  const todos = [...proximos, ...pasados];
  const ah = ajustes.hero;
  // Evento del hero: el próximo (automático), uno elegido o ninguno (contenido propio)
  const h =
    ah.origen === "propio" ? undefined : ah.origen === "evento" ? todos.find((e) => e.id === ah.evento_id) : (tours[0] ?? proximos[0]);
  const o = (v: string | undefined | null) => (v && v.trim() ? v.trim() : null); // texto escrito en el panel
  const europeTour = proximos.find((e) => e.serie === "europe-tour");
  const main = sponsors.find((s) => s.nivel === "main");
  const otros = sponsors.filter((s) => s.nivel !== "main").map((s) => ({ nombre: s.nombre, logo: s.logo_url }));
  // Eventos recientes: los elegidos en el panel, o los últimos celebrados
  const elegidos = ajustes.recientes.map((id) => todos.find((e) => e.id === id)).filter((e): e is Evento => !!e);
  const [reciente, ...masRecientes] = elegidos.length ? elegidos : pasados;
  const mediaPropia = ah.media === "video" ? { imagen: o(ah.imagen), video: o(ah.video) } : { imagen: o(ah.imagen), video: null };
  const productos = ajustes.productos.filter((p) => p.titulo);

  const d = {
    verde: "#00904F",
    overlay: (ajustes.sixter?.oscurecer ?? 60) / 100,
    historia: {
      foto: o(ajustes.historia?.foto),
      posicion: ajustes.historia?.posicion === "top" ? "center top" : ajustes.historia?.posicion === "bottom" ? "center bottom" : "center",
    },
    sixter: {
      foto: o(ajustes.sixter?.foto),
      posicion: ajustes.sixter?.posicion === "top" ? "center top" : ajustes.sixter?.posicion === "bottom" ? "center bottom" : "center",
    },
    hrefEuropeTour: europeTour ? `/eventos/${europeTour.slug}` : "/eventos?tipo=tour",
    hero: {
      ...(h
        ? {
            etiqueta: o(ah.etiqueta) ?? (h.serie === "europe-tour" ? "EUROPE TOUR" : etiquetaTipo(h.tipo).toUpperCase()),
            meta: o(ah.meta) ?? `${mesEvento(h.fecha_inicio)} · Plazas limitadas`,
            titulo: o(ah.titulo) ?? h.titulo,
            texto: o(ah.texto) ?? h.resumen ?? h.subtitulo ?? "",
            ...(mediaPropia.imagen || mediaPropia.video
              ? mediaPropia
              : { imagen: imagenDe(h), video: h.hero_tipo === "video" ? h.hero_url : null }),
            href: o(ah.href) ?? `/eventos/${h.slug}`,
          }
        : {
            etiqueta: o(ah.etiqueta) ?? "",
            meta: o(ah.meta) ?? "",
            titulo: o(ah.titulo) ?? "Conducir los mejores coches",
            texto: o(ah.texto) ?? "",
            ...mediaPropia,
            href: o(ah.href) ?? "/eventos",
          }),
      cta: ah.cta === undefined ? "Ver evento" : (o(ah.cta) ?? ""),
      posicion: ah.posicion === "top" ? "center top" : ah.posicion === "bottom" ? "center bottom" : "center",
      capa: colorCapa(ah.capa_color, ah.capa_opacidad),
    },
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
      ? { titulo: reciente.titulo, meta: `${anio(reciente.fecha_inicio)} · Ver evento`, foto: imagenDe(reciente), href: `/eventos/${reciente.slug}` }
      : { titulo: "", meta: "", foto: null },
    galerias: masRecientes.slice(0, 4).map((e) => ({ titulo: e.titulo, meta: `${anio(e.fecha_inicio)}`, href: `/eventos/${e.slug}` })),
    news: posts.slice(0, 4).map((p) => ({
      cat: (CATEGORIAS[p.categoria] ?? "").toUpperCase(),
      titulo: p.titulo,
      fecha: fechaEvento(p.publicado_en),
      href: `/news/${p.slug}`,
      foto: p.portada_url,
    })),
    instagram: instagram.length ? instagram : Array.from({ length: 6 }, () => ({ href: perfilIg, foto: null, alt: "@6to6motor en Instagram" })),
    hayProductos: productos.length > 0,
    tienda: o(ajustes.tienda) ?? "#",
    productos: productos.map((p) => ({ nombre: p.titulo, precio: p.precio ?? "", foto: p.foto ?? null, href: p.url, nuevo: false })),
    tv: {
      url: o(ajustes.tv.url),
      id: ajustes.tv.url?.match(/[?&]v=([A-Za-z0-9_-]{11})/)?.[1] ?? "",
      titulo: ajustes.tv.titulo ?? "",
      foto: ajustes.tv.foto ?? null,
    },
    cifras: [
      { valor: "20", label: "años desde 2006" },
      { valor: "+4.500", label: "Sixters en la comunidad" },
      { valor: "+200", label: "rutas, trackdays y tours" },
      { valor: "+75K", label: "seguidores en Instagram" },
    ],
  };

  const negro = ajustes.tema === "oscuro";
  return (
    <div className={negro ? "home-oscura bg-negro" : undefined}>
      <div className="hidden md:block">{negro ? <HomeEscritorioOscura d={d} /> : <HomeEscritorio d={d} />}</div>
      <div className="md:hidden">{negro ? <HomeMovilOscura d={d} /> : <HomeMovil d={d} />}</div>
      <VideosYouTube />
    </div>
  );
}
