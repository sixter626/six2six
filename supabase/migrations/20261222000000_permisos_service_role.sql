-- Las Edge Functions (pagos con Stripe) usan el rol service_role. Faltaban sus permisos
-- sobre las tablas: "permission denied for table perfiles". Se los damos, también para
-- las tablas que se creen en adelante.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
