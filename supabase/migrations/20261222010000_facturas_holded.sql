-- Facturas en Holded: una por pago. Si el Miembro aún no tiene datos fiscales, la factura
-- sale a su nombre (sin NIF), así que el enlace a datos_facturacion pasa a ser opcional.
alter table facturas alter column datos_facturacion_id drop not null;
create unique index if not exists facturas_una_por_inscripcion on facturas (inscripcion_id) where tipo = 'ordinaria' and inscripcion_id is not null;
create unique index if not exists facturas_una_por_membership on facturas (membership_id) where tipo = 'ordinaria' and membership_id is not null;
