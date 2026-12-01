-- Importación del blog de Wix: identificador de origen para no duplicar al repetir.
alter table posts add column if not exists wix_id text unique;
