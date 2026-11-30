# SIX2SIX · Instrucciones para Claude

- Idioma: todo en español (código de dominio, textos, commits). Nombres de tablas y campos en español, como en `supabase/migrations`.
- Nomenclatura obligatoria: Miembro (no socio), Membership Anual (no cuota), Eventos (no calendario), "Ver evento", "Inscríbete" en la app, "Solicitar plaza" en la web.
- Tono: comunidad muy exclusiva de propietarios de supercars. Sobrio, nunca comercial.
- La lógica de negocio va en Supabase (RLS, funciones, Edge Functions), nunca solo en Next.js: la app nativa (Expo) debe poder reutilizarla.
- Web y app usan los mismos datos y las mismas plantillas de ficha de evento y News; solo cambia el CTA.
- Los diseños de referencia son los canvas "SIX2SIX — Web pública", "Panel de administración" y "App de miembros".
- El equipo no es técnico: explicar los cambios en lenguaje llano y dejar siempre un enlace de prueba de Vercel.
