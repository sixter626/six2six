# SIX2SIX

Web pública (6to6motor.com), panel de administración y app de miembros de SIX2SIX.

## Estructura
| Carpeta | Qué es |
|---|---|
| `apps/web` | Next.js: web pública, panel de admin (`/admin`) y app de miembros como web app (`/app`). Se publica en Vercel. |
| `apps/mobile` | (Fase 3) App nativa con Expo, sobre la misma base de datos. |
| `supabase/migrations` | Esquema de la base de datos (Supabase / PostgreSQL). |

## Principio
Toda la lógica de negocio vive en Supabase (reglas RLS, funciones SQL y Edge Functions). Web, panel y apps solo muestran y envían datos, así la app nativa reutiliza todo.

## Puesta en marcha (local)
```bash
cd apps/web
cp .env.example .env.local   # rellenar con las claves de Supabase
npm install
npm run dev
```

## Documentación
El estado del proyecto, las decisiones, los flujos y los diseños están en el proyecto "New WEB" de Claude.
