/* eslint-disable */
// @ts-nocheck
// Generado desde el canvas "SIX2SIX — Web pública" (vista-MainMovil.dc.html). No editar a mano: regenerar.
import { Fragment } from "react";

export function HomeMovil({ d }: { d: any }) {
  return (
    <>
      <style>{"@keyframes marquesina{from{transform:translateX(0)}to{transform:translateX(-50%)}}\n.marquesina{animation:marquesina 24s linear infinite}\n@media (prefers-reduced-motion: reduce){.marquesina{animation:none}}"}</style>
    <div style={{ background: "#0B0B0C", color: "#FFFFFF", fontFamily: "Archivo, system-ui, sans-serif", minHeight: "100vh" }}>
      {/* HERO A SANGRE CON MENÚ ENCIMA */}
      <section style={{ position: "relative", height: "640px", background: "#1F2124", color: "#FFFFFF", display: "flex", alignItems: "flex-end" }}>
        {d.hero.video ? <><video src={d.hero.video} autoPlay muted loop playsInline style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover", objectPosition: d.hero.posicion || "center"}} />{d.hero.capa ? <div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: d.hero.capa}} /> : null}<div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)"}} /></> : d.hero.imagen ? <><img src={d.hero.imagen} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover", objectPosition: d.hero.posicion || "center"}} />{d.hero.capa ? <div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: d.hero.capa}} /> : null}<div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)"}} /></> : null}
        <header style={{ position: "absolute", top: "0", left: "0", right: "0" }}>
          <div style={{ maxWidth: "none", padding: "16px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px" }}>
            <a href="/" style={{ fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "24px", letterSpacing: "0.02em", textDecoration: "none", color: "#FFFFFF" }}>
              <svg role="img" aria-label="SIX2SIX" style={{ height: "24px", width: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 301.05 69.35" fill="currentColor">
                <path d="M36.4,69.12c1.73-1.26,3.26-3.63,4.59-7.09.13-.2,1.03-2.89,2.7-8.09,1.4-4.26,2.1-7.95,2.1-11.08s-.8-5.53-2.4-6.99l-9.19-7.96c-2.13-1.86-3.19-4.18-3.19-6.96,0-1.66.36-3.68,1.1-6.07.73-2.39,1.46-3.88,2.2-4.48.4-.33,1.33-.5,2.8-.5,1,0,1.5.66,1.5,1.96,0,.79-.15,1.8-.46,3.04l-3.41,11.17h15.56L58.24,0H25.59c-2.19,1.25-3.75,2.5-4.68,3.75-.33.53-1,1.98-2,4.35l-3.81,12.68c-.72,1.47-1.08,3.21-1.08,5.21,0,3.74,1.06,6.54,3.17,8.41l9.74,8.74c.58.47.87,1.73.87,3.78,0,3.18-.57,6.55-1.7,10.09-1.13,3.55-2.76,5.32-4.89,5.32-1.6,0-2.4-.9-2.4-2.7,0-.8.16-1.7.49-2.7l4.18-13.88h-15.47L0,69.35h35.98c.14-.08.29-.15.42-.23">
                </path>
                <polygon points="84.88 0 67.12 0 45.92 69.35 63.68 69.35 84.88 0">
                </polygon>
                <polygon points="96.11 58.69 96.11 69.35 114.25 69.35 112.39 35.19 135.87 0 117.79 0 110.4 11.73 110.4 0 92.11 0 94.12 35.23 71.36 69.35 89.48 69.35 96.11 58.69">
                </polygon>
                <path d="M148.74,24.41l2.93-11.1c1.13-3.66,2.89-5.5,5.28-5.5,1.46,0,2.19.7,2.19,2.1,0,.8-.23,1.94-.7,3.4-.8,2.93-.61,3.05-2.21,5.92-1.6,2.86-2.93,4.59-3.99,5.19l-14.94,8.65c-2.75,1.59-5.19,3.84-7.34,6.75-1.88,2.58-2.98,4.86-3.32,6.85l-6.76,22.28h38.45l3.49-12.87h-23.22l1.48-3.5c1.79-5.86,5.18-10.19,10.16-12.99l13.98-7.99c4.93-2.86,8.72-8.89,11.38-18.08,1.86-6.52,2.8-10.55,2.8-12.08,0-.53-.06-1-.14-1.44h-37.48l-7.5,24.41h15.45Z">
                </path>
                <path d="M201.57,69.12c1.73-1.26,3.26-3.63,4.59-7.09.13-.2,1.03-2.89,2.7-8.09,1.4-4.26,2.1-7.95,2.1-11.08s-.8-5.53-2.4-6.99l-9.19-7.96c-2.13-1.86-3.2-4.18-3.2-6.96,0-1.66.37-3.68,1.1-6.07.73-2.39,1.46-3.88,2.2-4.48.4-.33,1.33-.5,2.8-.5,1,0,1.5.66,1.5,1.96,0,.79-.15,1.8-.46,3.04l-3.41,11.17h15.56l7.96-26.08h-32.65c-2.19,1.25-3.75,2.5-4.68,3.75-.33.53-1,1.98-2,4.35l-3.81,12.68c-.72,1.47-1.08,3.21-1.08,5.21,0,3.74,1.06,6.54,3.17,8.41l9.74,8.74c.58.47.87,1.73.87,3.78,0,3.18-.57,6.55-1.7,10.09-1.13,3.55-2.76,5.32-4.89,5.32-1.6,0-2.4-.9-2.4-2.7,0-.8.16-1.7.49-2.7l4.18-13.88h-15.47l-8.02,26.3h35.98c.14-.08.29-.15.42-.23">
                </path>
                <polygon points="250.05 0 232.3 0 211.1 69.35 228.85 69.35 250.05 0">
                </polygon>
                <polygon points="261.29 58.69 261.29 69.35 279.42 69.35 277.57 35.19 301.05 0 282.97 0 275.57 11.73 275.57 0 257.28 0 259.29 35.23 236.53 69.35 254.66 69.35 261.29 58.69">
                </polygon>
              </svg>
            </a>
            <a href="/menu" aria-label="Abrir menú" style={{ width: "44px", height: "44px", marginRight: "-10px", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", color: "#FFFFFF" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16">
                </path>
              </svg>
            </a>
          </div>
        </header>
        <div style={{ width: "100%", maxWidth: "none", padding: "0 20px 80px", position: "relative", boxSizing: "border-box" }}>
          <div style={{ maxWidth: "660px", display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              {(d.hero.etiqueta) ? (
                <>
                  <span style={{ fontSize: "11px", fontWeight: "600", letterSpacing: "0.14em", padding: "5px 10px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.8)", background: "transparent", color: "#FFFFFF" }}>
                    {String(d.hero.etiqueta ?? '')}
                  </span>
                </>
              ) : null}
            </div>
            <h1 className="hero-titulo" style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "46px", lineHeight: "0.9", letterSpacing: "-0.01em", textTransform: "uppercase" }}>
              {String(d.hero.titulo ?? '')}
            </h1>
            <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.5", color: "#E4E6E8" }}>
              {String(d.hero.texto ?? '')}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "6px" }}>
              {(d.hero.cta) ? (
                <>
                  <a href={d.hero.href} style={{ height: "52px", padding: "0 28px", borderRadius: "999px", background: String(d.verde ?? ''), color: "#FFFFFF", display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", fontWeight: "700", textDecoration: "none" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                      <path d="M7 4l13 8-13 8z">
                      </path>
                    </svg>
                    {String(d.hero.cta ?? '')}
                  </a>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </section>
      {/* SPONSORS · MAIN FIJO + MARQUESINA */}
      <section aria-label="Sponsors" style={{ padding: "28px 20px 0" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "12px 0", borderRadius: "10px", overflow: "hidden" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
            <div style={{ width: "260px", height: "96px", borderRadius: "999px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", color: "#9AA0A6" }}>
              {d.main.logo ? <img data-logo="color" src={d.main.logo} alt={d.main.nombre} style={{maxHeight: "90%", maxWidth: "92%", objectFit: "contain", filter: "none"}} /> : d.main.nombre}
            </div>
            <span style={{ display: "none", fontSize: "10px", fontWeight: "700", letterSpacing: "0.16em", color: "#9AA0A6" }}>
              MAIN SPONSOR
            </span>
          </div>
          <div style={{ width: "100%", overflow: "hidden" }}>
            <div className="marquesina" style={{ display: "flex", gap: "12px", width: "max-content" }}>
              {(d.logosMarquesina ?? []).map((l: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ flex: "0 0 170px", height: "96px", borderRadius: "999px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "600", color: "#9AA0A6" }}>
                    {l.logo ? <img data-logo="" src={l.logo} alt={l.nombre} style={{maxHeight: "90%", maxWidth: "92%", objectFit: "contain", filter: "brightness(0) invert(1)"}} /> : l.nombre}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>
      {/* FILA: TOURS (pósters 3:4) */}
      <section style={{ maxWidth: "none", padding: "32px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px", flexWrap: "wrap" }}>
          <h2 style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "22px", textTransform: "uppercase" }}>
            Tours
          </h2>
          <a href="/eventos" style={{ fontSize: "14px", fontWeight: "700", color: String(d.verde ?? '') }}>
            Todos los tours
          </a>
        </div>
        <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "8px" }}>
          {(d.tours ?? []).map((t: any, $index: number) => (
            <Fragment key={$index}>
              <a href={t.href} style={{ flex: "0 0 136px", display: "flex", flexDirection: "column", gap: "8px", textDecoration: "none", color: "#FFFFFF" }}>
                <div style={{ position: "relative", aspectRatio: "3 / 4", borderRadius: "10px", background: "#1F2124", overflow: "hidden" }}>
                  {t.poster ? <><img src={t.poster} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"}} /></> : null}
                </div>
                <span style={{ fontSize: "14px", fontWeight: "700", lineHeight: "1.2" }}>
                  {String(t.titulo ?? '')}
                </span>
                <span style={{ fontSize: "12px", color: "#9AA0A6" }}>
                  {String(t.meta ?? '')}
                </span>
              </a>
            </Fragment>
          ))}
        </div>
      </section>
      {/* FILA: PRÓXIMAS RUTAS (pósters verticales) */}
      <section id="calendario" style={{ maxWidth: "none", padding: "32px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px", flexWrap: "wrap" }}>
          <h2 style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "22px", textTransform: "uppercase" }}>
            Rutas
          </h2>
          <a href="/eventos" style={{ fontSize: "14px", fontWeight: "700", color: String(d.verde ?? '') }}>
            Ver calendario completo
          </a>
        </div>
        <div style={{ display: "flex", gap: "12px", overflowX: "auto", paddingBottom: "8px" }}>
          {(d.rutas ?? []).map((r: any, $index: number) => (
            <Fragment key={$index}>
              <a href={r.href} style={{ flex: "0 0 136px", display: "flex", flexDirection: "column", gap: "8px", textDecoration: "none", color: "#FFFFFF" }}>
                <div style={{ position: "relative", aspectRatio: "3 / 4", borderRadius: "10px", background: "#1A1B1D", overflow: "hidden" }}>
                  {r.poster ? <><img src={r.poster} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"}} /></> : null}
                </div>
                <span style={{ fontSize: "14px", fontWeight: "700", lineHeight: "1.2" }}>
                  {String(r.titulo ?? '')}
                </span>
                <span style={{ fontSize: "12px", color: "#9AA0A6" }}>
                  {String(r.fecha ?? '')}
                </span>
              </a>
            </Fragment>
          ))}
        </div>
      </section>
      {/* HAZTE SIXTER: dos pasos (miembro → app) */}
      <section id="miembro" style={{ maxWidth: "none", padding: "40px 20px 0" }}>
        <div style={{ border: "1px solid #FFFFFF", borderRadius: "10px", background: "#1A1B1D", display: "flex", flexDirection: "column", gap: "18px", padding: "32px 22px" }}>
          <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.14em", color: "#00904F" }}>
            COMUNIDAD SIX2SIX
          </span>
          <h2 style={{ fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", lineHeight: "0.92", textTransform: "uppercase", margin: "0", fontSize: "40px" }}>
            Únete a la
            <br />
            comunidad
          </h2>
          <p style={{ margin: "0", fontSize: "13px", lineHeight: "1.5", color: "#C4C7CA" }}>
            Para garantizar el ambiente familiar en la comunidad Sixter requerimos a todos los participantes hacerse Miembro para poder inscribirse en los eventos. Con el Membership Anual entras en el calendario completo, la app y todas las ventajas de formar parte de la comunidad.
          </p>
          <ul style={{ margin: "0", padding: "0", listStyle: "none", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 12px", fontSize: "12px", lineHeight: "1.3", color: "#E4E6E8" }}>
            <li style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
              <svg width="14" height="14" style={{ flex: "0 0 auto", marginTop: "1px" }} viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5L20 7">
                </path>
              </svg>
              Acceso prioritario a Rutas y Tours
            </li>
            <li style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
              <svg width="14" height="14" style={{ flex: "0 0 auto", marginTop: "1px" }} viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5L20 7">
                </path>
              </svg>
              App con carnet digital
            </li>
            <li style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
              <svg width="14" height="14" style={{ flex: "0 0 auto", marginTop: "1px" }} viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5L20 7">
                </path>
              </svg>
              Descuento en Productos
            </li>
            <li style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
              <svg width="14" height="14" style={{ flex: "0 0 auto", marginTop: "1px" }} viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5L20 7">
                </path>
              </svg>
              Ventajas en Partners y Colaboradores
            </li>
            <li style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
              <svg width="14" height="14" style={{ flex: "0 0 auto", marginTop: "1px" }} viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5L20 7">
                </path>
              </svg>
              Garage con tus coches
            </li>
            <li style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
              <svg width="14" height="14" style={{ flex: "0 0 auto", marginTop: "1px" }} viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5L20 7">
                </path>
              </svg>
              Reserva rápida de eventos
            </li>
            <li style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
              <svg width="14" height="14" style={{ flex: "0 0 auto", marginTop: "1px" }} viewBox="0 0 24 24" fill="none" stroke="#00904F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5L20 7">
                </path>
              </svg>
              Ventas privadas en productos y coches
            </li>
          </ul>
          <div style={{ height: "1px", background: "#2A2C2F", margin: "6px 0" }}>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ flex: "0 0 auto", width: "32px", height: "32px", borderRadius: "999px", background: "#00904F", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: "800" }}>
                  1
                </span>
                <span style={{ flex: "1 1 auto", width: "2px", minHeight: "24px", background: "#3C4043", marginTop: "8px" }}>
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingBottom: "24px" }}>
                <span style={{ fontSize: "18px", fontWeight: "800" }}>
                  Hazte miembro
                </span>
                <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#C4C7CA" }}>
                  Solicita tu plaza. Cuando se apruebe, activas tu Membership Anual.
                </span>
                <a href="/membership" style={{ alignSelf: "flex-start", height: "48px", padding: "0 24px", borderRadius: "999px", background: "#00904F", color: "#FFFFFF", display: "flex", alignItems: "center", fontSize: "15px", fontWeight: "700", textDecoration: "none" }}>
                  Quiero ser miembro
                </a>
              </div>
            </div>
            <div style={{ display: "flex", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ flex: "0 0 auto", width: "32px", height: "32px", borderRadius: "999px", background: "#00904F", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: "800" }}>
                  2
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingBottom: "0" }}>
                <span style={{ fontSize: "18px", fontWeight: "800" }}>
                  Entra en la app
                </span>
                <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#C4C7CA" }}>
                  Descárgala y accede con el email de tu invitación: eventos, inscripciones y tu carnet.
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  <a href={d.app.ios} target="_blank" rel="noopener" aria-label="Descárgala en App Store" style={{ display: "block", lineHeight: "0" }}>
                    <img src="/tiendas/app-store.png" alt="Descárgala en App Store" style={{ height: "48px", width: "auto", display: "block" }} />
                  </a>
                  <a href={d.app.android} target="_blank" rel="noopener" aria-label="Disponible en Google Play" style={{ display: "block", lineHeight: "0" }}>
                    <img src="/tiendas/google-play.png" alt="Disponible en Google Play" style={{ height: "48px", width: "auto", display: "block" }} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* MEDIA */}
      <section id="media" style={{ maxWidth: "none", padding: "40px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px", flexWrap: "wrap" }}>
          <h2 style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "22px", textTransform: "uppercase" }}>
            Eventos recientes
          </h2>
          <a href="/eventos" style={{ fontSize: "14px", fontWeight: "700", color: String(d.verde ?? '') }}>
            Más de 160 eventos en el archivo
          </a>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gridAutoRows: "160px", gridAutoFlow: "dense", gap: "12px", maxHeight: "676px", overflow: "hidden" }}>
          <div style={{ gridColumn: "span 2", gridRow: "span 2", borderRadius: "10px", background: "#1A1B1D", display: "flex", position: "relative", overflow: "hidden", flexDirection: "column", justifyContent: "flex-end", padding: "20px", gap: "4px" }}>
            {d.destacado.foto ? <><img src={d.destacado.foto} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"}} /></> : null}
            <span style={{ fontSize: "24px", fontWeight: "800", position: "relative" }}>
              {String(d.destacado.titulo ?? '')}
            </span>
            <span style={{ fontSize: "15px", fontWeight: "600", color: "#FFFFFF", position: "relative" }}>
              {String(d.destacado.meta ?? '')}
            </span>
          </div>
          {(d.galerias ?? []).map((g: any, $index: number) => (
            <Fragment key={$index}>
              <a href={g.href} style={{ position: "relative", borderRadius: "10px", background: "#1A1B1D", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "16px", gap: "2px", textDecoration: "none", color: "#FFFFFF" }}>
                {g.foto ? <><img src={g.foto} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"}} /><div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)"}} /></> : null}
                <span style={{ position: "relative", fontSize: "17px", fontWeight: "700" }}>
                  {String(g.titulo ?? '')}
                </span>
                <span style={{ position: "relative", fontSize: "14px", fontWeight: "600", color: "#FFFFFF" }}>
                  {String(g.meta ?? '')}
                </span>
              </a>
            </Fragment>
          ))}
        </div>
      </section>
      {/* NEWS */}
      <section id="news" style={{ maxWidth: "none", padding: "40px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px", flexWrap: "wrap" }}>
          <h2 style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "22px", textTransform: "uppercase" }}>
            Sixter News
          </h2>
          <a href="/news" style={{ fontSize: "14px", fontWeight: "700", color: String(d.verde ?? '') }}>
            Todas las noticias
          </a>
        </div>
        <div style={{ display: "flex", gap: "12px", overflowX: "auto", scrollSnapType: "x mandatory", scrollPaddingInline: "20px", margin: "0 -20px", padding: "0 20px 8px" }}>
          {(d.news ?? []).map((n: any, $index: number) => (
            <Fragment key={$index}>
              <a href={n.href} style={{ flex: "0 0 260px", scrollSnapAlign: "start", position: "relative", aspectRatio: "3 / 4", borderRadius: "10px", background: "#2A2C2F", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", textDecoration: "none", color: "#FFFFFF" }}>
                {n.foto ? <><img src={n.foto} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"}} /></> : null}
                <div style={{ position: "relative", padding: "40px 20px 22px", display: "flex", flexDirection: "column", gap: "10px", background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 100%)" }}>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <span style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.1em", color: "#FFFFFF" }}>
                      {String(n.cat ?? '')}
                    </span>
                    <span style={{ fontSize: "12px", color: "#FFFFFF" }}>
                      {String(n.fecha ?? '')}
                    </span>
                  </div>
                  <span style={{ fontSize: "20px", fontWeight: "700", lineHeight: "1.25", color: "#FFFFFF" }}>
                    {String(n.titulo ?? '')}
                  </span>
                </div>
              </a>
            </Fragment>
          ))}
        </div>
      </section>
      {/* HISTORIA */}
      <section id="historia" style={{ maxWidth: "none", padding: "40px 20px 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "12px" }}>
          <div style={{ position: "relative", overflow: "hidden", aspectRatio: "1 / 1", borderRadius: "10px", background: "#1A1B1D", display: "flex", alignItems: "flex-end", padding: "22px" }}>
            {d.historia.foto ? <><img src={d.historia.foto} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover", objectPosition: d.historia.posicion || "center"}} /></> : null}
          </div>
          <div style={{ borderRadius: "10px", background: "#FFFFFF", color: "#0B0B0C", padding: "28px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "18px" }}>
            <img src="/20-anos.svg" alt="20 años SIX2SIX" style={{ width: "64px", height: "auto", display: "block" }} />
            <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.14em", color: "#008549" }}>
              HISTORIA
            </span>
            <h2 style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "30px", lineHeight: "0.95", textTransform: "uppercase" }}>
              20 años
              <br />
              recorriendo Europa
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#3C4043" }}>
              Desde 2006 los Sixters recorren carreteras de toda Europa. Más de 200 rutas, trackdays y tours, y una comunidad de más de 4.500 miembros.
            </p>
            <a href="/historia" style={{ alignSelf: "flex-start", height: "48px", padding: "0 24px", borderRadius: "999px", border: "1.5px solid #0B0B0C", color: "#0B0B0C", display: "flex", alignItems: "center", fontSize: "14px", fontWeight: "700", textDecoration: "none" }}>
              Nuestra historia
            </a>
          </div>
        </div>
      </section>
      {/* SHOP (productos destacados desde Shopify) */}
      {(d.hayProductos) ? (
        <>
          <section id="shop" style={{ maxWidth: "none", padding: "40px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "16px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.14em", color: String(d.verde ?? '') }}>
                  SHOP OFICIAL
                </span>
                <h2 style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "22px", textTransform: "uppercase" }}>
                  Productos destacados
                </h2>
              </div>
              <a href={d.tienda} target="_blank" rel="noopener" style={{ fontSize: "14px", fontWeight: "700", color: String(d.verde ?? '') }}>
                Ir a la tienda
              </a>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "20px 12px" }}>
              {(d.productosMovil ?? []).map((p: any, $index: number) => (
                <Fragment key={$index}>
                  <a href={p.href} target="_blank" rel="noopener" style={{ display: "flex", flexDirection: "column", gap: "12px", textDecoration: "none", color: "#FFFFFF" }}>
                    <div style={{ position: "relative", aspectRatio: "3 / 4", overflow: "hidden", borderRadius: "10px", background: "#1A1B1D", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {p.foto ? <><img src={p.foto} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"}} /></> : null}
                      {(p.nuevo) ? (
                        <>
                          <span style={{ position: "absolute", left: "12px", top: "12px", fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", padding: "5px 10px", borderRadius: "999px", background: "#0B0B0C", color: "#FFFFFF" }}>
                            NUEVO
                          </span>
                        </>
                      ) : null}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "600", lineHeight: "1.35" }}>
                        {String(p.nombre ?? '')}
                      </span>
                      <span style={{ fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap", color: "#9AA0A6" }}>
                        {String(p.precio ?? '')}
                      </span>
                    </div>
                  </a>
                </Fragment>
              ))}
            </div>
          </section>
        </>
      ) : null}
      {/* 6TO6TV */}
      {(d.tv.hay) ? (
        <>
          <section id="tv" style={{ maxWidth: "none", padding: "40px 20px 0", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
              <h2 style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "22px", textTransform: "uppercase" }}>
                6TO6TV
              </h2>
              <a href="https://www.youtube.com/user/6to6TV" target="_blank" rel="noopener" style={{ fontSize: "14px", fontWeight: "700", color: String(d.verde ?? '') }}>
                Ver canal
              </a>
            </div>
            <a href={d.tv.url} data-youtube={d.tv.id} target="_blank" rel="noopener" aria-label={"Reproducir " + String(d.tv.titulo ?? '')} style={{ position: "relative", display: "block", aspectRatio: "16 / 9", borderRadius: "10px", overflow: "hidden", background: "#1F2124", textDecoration: "none", color: "#FFFFFF" }}>
              {d.tv.foto ? <><img src={d.tv.foto} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover", transform: "scale(1.08)"}} /><div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)"}} /></> : null}
              <span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: "56px", height: "56px", borderRadius: "999px", background: String(d.verde ?? ''), display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                  <path d="M8 5l12 7-12 7z">
                  </path>
                </svg>
              </span>
              <span style={{ position: "absolute", left: "16px", right: "22px", bottom: "14px", fontSize: "14px", fontWeight: "700" }}>
                {String(d.tv.titulo ?? '')}
              </span>
            </a>
            <div style={{ display: "flex", gap: "12px", overflowX: "auto", scrollSnapType: "x mandatory", scrollPaddingInline: "20px", margin: "0 -20px", padding: "0 20px 8px" }}>
              {(d.shorts ?? []).map((s: any, $index: number) => (
                <Fragment key={$index}>
                  <a href={s.url} data-youtube={s.id} target="_blank" rel="noopener" aria-label={"Reproducir " + String(s.titulo ?? '')} style={{ position: "relative", display: "block", flex: "0 0 150px", scrollSnapAlign: "start", aspectRatio: "9 / 16", borderRadius: "10px", overflow: "hidden", background: "#1F2124", textDecoration: "none", color: "#FFFFFF" }}>
                    {s.foto ? <><img src={s.foto} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"}} /><div style={{position: "absolute", inset: 0, borderRadius: "inherit", background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)"}} /></> : null}
                    <span style={{ position: "absolute", left: "12px", top: "12px", fontSize: "10px", fontWeight: "700", letterSpacing: "0.1em", padding: "4px 8px", borderRadius: "999px", background: "rgba(255,255,255,0.14)" }}>
                      SHORT
                    </span>
                    <span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: "40px", height: "40px", borderRadius: "999px", background: String(d.verde ?? ''), display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                        <path d="M8 5l12 7-12 7z">
                        </path>
                      </svg>
                    </span>
                    <span style={{ position: "absolute", left: "12px", right: "12px", bottom: "12px", fontSize: "13px", fontWeight: "700", lineHeight: "1.3" }}>
                      {String(s.titulo ?? '')}
                    </span>
                  </a>
                </Fragment>
              ))}
            </div>
          </section>
        </>
      ) : null}
      {/* INSTAGRAM */}
      <section id="instagram" style={{ maxWidth: "none", padding: "40px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          <h2 style={{ margin: "0", fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "22px", textTransform: "uppercase" }}>
            @6to6motor
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <a href="https://www.instagram.com/6to6motor/" target="_blank" rel="noopener" style={{ fontSize: "14px", fontWeight: "700", color: String(d.verde ?? '') }}>
              Síguenos en Instagram
            </a>
            <span style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <a href="https://www.instagram.com/6to6motor/" target="_blank" rel="noopener" aria-label="Instagram de 6to6" style={{ display: "flex", color: "#FFFFFF" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5">
                  </rect>
                  <circle cx="12" cy="12" r="4.2">
                  </circle>
                  <circle cx="17.4" cy="6.6" r="1" fill="#FFFFFF" stroke="none">
                  </circle>
                </svg>
              </a>
              <a href="https://www.tiktok.com/@6to6motor" target="_blank" rel="noopener" aria-label="TikTok de 6to6" style={{ display: "flex", color: "#FFFFFF" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                  <path d="M16.6 3c.3 2.2 1.7 3.8 4 4v3.1c-1.5.1-2.9-.4-4-1.2v6.2c0 3.4-2.6 5.9-5.8 5.9S5 18.5 5 15.3s2.6-5.8 5.9-5.8c.3 0 .6 0 .9.1v3.2a2.7 2.7 0 0 0-.9-.1 2.6 2.6 0 1 0 2.6 2.6V3h3.1z">
                  </path>
                </svg>
              </a>
              <a href="https://www.youtube.com/user/6to6TV" target="_blank" rel="noopener" aria-label="YouTube de 6to6TV" style={{ display: "flex", color: "#FFFFFF" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                  <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.1V8.9l5.2 3.1L10 15.1z">
                  </path>
                </svg>
              </a>
            </span>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "8px" }}>
          {(d.instagram ?? []).map((i: any, $index: number) => (
            <Fragment key={$index}>
              <a href={i.href} target="_blank" rel="noopener" aria-label={i.alt} style={{ position: "relative", overflow: "hidden", display: "block", aspectRatio: "3 / 4", borderRadius: "10px", background: "#DADDE0" }}>
                {i.foto ? <><img src={i.foto} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: "inherit", objectFit: "cover"}} /></> : null}
              </a>
            </Fragment>
          ))}
        </div>
      </section>
      {/* CIFRAS (al final) */}
      <section style={{ maxWidth: "none", padding: "40px 20px 28px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
          {(d.cifras ?? []).map((c: any, $index: number) => (
            <Fragment key={$index}>
              <div style={{ padding: "24px 0", borderTop: "2px solid #FFFFFF", display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "28px", lineHeight: "1" }}>
                  {String(c.valor ?? '')}
                </span>
                <span style={{ fontSize: "14px", color: "#9AA0A6" }}>
                  {String(c.label ?? '')}
                </span>
              </div>
            </Fragment>
          ))}
        </div>
      </section>
      {/* SPONSORS · MAIN FIJO + MARQUESINA */}
      <section aria-label="Sponsors" style={{ padding: "8px 20px 40px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "12px 0", borderRadius: "10px", overflow: "hidden" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
            <div style={{ width: "260px", height: "96px", borderRadius: "999px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", color: "#9AA0A6" }}>
              {d.main.logo ? <img data-logo="color" src={d.main.logo} alt={d.main.nombre} style={{maxHeight: "90%", maxWidth: "92%", objectFit: "contain", filter: "none"}} /> : d.main.nombre}
            </div>
            <span style={{ display: "none", fontSize: "10px", fontWeight: "700", letterSpacing: "0.16em", color: "#9AA0A6" }}>
              MAIN SPONSOR
            </span>
          </div>
          <div style={{ width: "100%", overflow: "hidden" }}>
            <div className="marquesina" style={{ display: "flex", gap: "12px", width: "max-content" }}>
              {(d.logosMarquesina ?? []).map((l: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ flex: "0 0 170px", height: "96px", borderRadius: "999px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "600", color: "#9AA0A6" }}>
                    {l.logo ? <img data-logo="" src={l.logo} alt={l.nombre} style={{maxHeight: "90%", maxWidth: "92%", objectFit: "contain", filter: "brightness(0) invert(1)"}} /> : l.nombre}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>
      {/* PIE */}
      <footer style={{ background: "#0B0B0C", color: "#FFFFFF" }}>
        <div style={{ maxWidth: "none", padding: "32px 20px", display: "flex", flexWrap: "wrap", gap: "28px", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "320px" }}>
            <span style={{ fontFamily: "Archivo, sans-serif", fontStretch: "125%", fontWeight: "700", fontSize: "26px" }}>
              <svg role="img" aria-label="SIX2SIX" style={{ height: "21px", width: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 301.05 69.35" fill="currentColor">
                <path d="M36.4,69.12c1.73-1.26,3.26-3.63,4.59-7.09.13-.2,1.03-2.89,2.7-8.09,1.4-4.26,2.1-7.95,2.1-11.08s-.8-5.53-2.4-6.99l-9.19-7.96c-2.13-1.86-3.19-4.18-3.19-6.96,0-1.66.36-3.68,1.1-6.07.73-2.39,1.46-3.88,2.2-4.48.4-.33,1.33-.5,2.8-.5,1,0,1.5.66,1.5,1.96,0,.79-.15,1.8-.46,3.04l-3.41,11.17h15.56L58.24,0H25.59c-2.19,1.25-3.75,2.5-4.68,3.75-.33.53-1,1.98-2,4.35l-3.81,12.68c-.72,1.47-1.08,3.21-1.08,5.21,0,3.74,1.06,6.54,3.17,8.41l9.74,8.74c.58.47.87,1.73.87,3.78,0,3.18-.57,6.55-1.7,10.09-1.13,3.55-2.76,5.32-4.89,5.32-1.6,0-2.4-.9-2.4-2.7,0-.8.16-1.7.49-2.7l4.18-13.88h-15.47L0,69.35h35.98c.14-.08.29-.15.42-.23">
                </path>
                <polygon points="84.88 0 67.12 0 45.92 69.35 63.68 69.35 84.88 0">
                </polygon>
                <polygon points="96.11 58.69 96.11 69.35 114.25 69.35 112.39 35.19 135.87 0 117.79 0 110.4 11.73 110.4 0 92.11 0 94.12 35.23 71.36 69.35 89.48 69.35 96.11 58.69">
                </polygon>
                <path d="M148.74,24.41l2.93-11.1c1.13-3.66,2.89-5.5,5.28-5.5,1.46,0,2.19.7,2.19,2.1,0,.8-.23,1.94-.7,3.4-.8,2.93-.61,3.05-2.21,5.92-1.6,2.86-2.93,4.59-3.99,5.19l-14.94,8.65c-2.75,1.59-5.19,3.84-7.34,6.75-1.88,2.58-2.98,4.86-3.32,6.85l-6.76,22.28h38.45l3.49-12.87h-23.22l1.48-3.5c1.79-5.86,5.18-10.19,10.16-12.99l13.98-7.99c4.93-2.86,8.72-8.89,11.38-18.08,1.86-6.52,2.8-10.55,2.8-12.08,0-.53-.06-1-.14-1.44h-37.48l-7.5,24.41h15.45Z">
                </path>
                <path d="M201.57,69.12c1.73-1.26,3.26-3.63,4.59-7.09.13-.2,1.03-2.89,2.7-8.09,1.4-4.26,2.1-7.95,2.1-11.08s-.8-5.53-2.4-6.99l-9.19-7.96c-2.13-1.86-3.2-4.18-3.2-6.96,0-1.66.37-3.68,1.1-6.07.73-2.39,1.46-3.88,2.2-4.48.4-.33,1.33-.5,2.8-.5,1,0,1.5.66,1.5,1.96,0,.79-.15,1.8-.46,3.04l-3.41,11.17h15.56l7.96-26.08h-32.65c-2.19,1.25-3.75,2.5-4.68,3.75-.33.53-1,1.98-2,4.35l-3.81,12.68c-.72,1.47-1.08,3.21-1.08,5.21,0,3.74,1.06,6.54,3.17,8.41l9.74,8.74c.58.47.87,1.73.87,3.78,0,3.18-.57,6.55-1.7,10.09-1.13,3.55-2.76,5.32-4.89,5.32-1.6,0-2.4-.9-2.4-2.7,0-.8.16-1.7.49-2.7l4.18-13.88h-15.47l-8.02,26.3h35.98c.14-.08.29-.15.42-.23">
                </path>
                <polygon points="250.05 0 232.3 0 211.1 69.35 228.85 69.35 250.05 0">
                </polygon>
                <polygon points="261.29 58.69 261.29 69.35 279.42 69.35 277.57 35.19 301.05 0 282.97 0 275.57 11.73 275.57 0 257.28 0 259.29 35.23 236.53 69.35 254.66 69.35 261.29 58.69">
                </polygon>
              </svg>
            </span>
            <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#B4B8BC" }}>
              Comunidad de entusiastas de los supercars organizada por 6to6 Motor desde 2006.
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "32px", fontSize: "14px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontWeight: "700", color: "#00904F" }}>
                Comunidad
              </span>
              <a href="/membership" style={{ color: "#E4E6E8", textDecoration: "none" }}>
                Hazte miembro
              </a>
              <a href="/historia" style={{ color: "#E4E6E8", textDecoration: "none" }}>
                Historia
              </a>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontWeight: "700", color: "#00904F" }}>
                Eventos
              </span>
              <a href="/eventos" style={{ color: "#E4E6E8", textDecoration: "none" }}>
                Eventos
              </a>
              <a href={d.hrefEuropeTour} style={{ color: "#E4E6E8", textDecoration: "none" }}>
                Europe Tour
              </a>
              <a href="/eventos" style={{ color: "#E4E6E8", textDecoration: "none" }}>
                Media
              </a>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontWeight: "700", color: "#00904F" }}>
                Contacto
              </span>
              <a href="/contacto" style={{ color: "#E4E6E8", textDecoration: "none" }}>
                Contacto
              </a>
              <a href="https://shop.6to6motor.com" target="_blank" rel="noopener" style={{ color: "#E4E6E8", textDecoration: "none" }}>
                Shop
              </a>
              <a href="/legal" style={{ color: "#E4E6E8", textDecoration: "none" }}>
                Aviso legal
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}
