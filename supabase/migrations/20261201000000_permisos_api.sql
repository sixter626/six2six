-- Permisos de la API de datos de Supabase.
-- Los proyectos nuevos no dan acceso automático a las tablas creadas por SQL.
-- Quién ve qué fila lo siguen decidiendo las reglas RLS del esquema v0.2.

grant usage on schema public to anon, authenticated;

-- Lectura: las reglas RLS filtran lo que cada uno puede ver.
grant select on all tables in schema public to anon, authenticated;

-- Escritura solo para usuarios con sesión (RLS decide qué filas).
grant insert, update, delete on all tables in schema public to authenticated;

-- El formulario de solicitud de admisión es público.
grant insert on public.solicitudes_admision to anon;

grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to anon, authenticated;

-- Lo mismo para las tablas, secuencias y funciones que se creen más adelante.
alter default privileges in schema public grant select on tables to anon, authenticated;
alter default privileges in schema public grant insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
