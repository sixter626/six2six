-- Eventos pasados: vídeo opcional y trazabilidad de la importación desde las galerías de Wix
alter table eventos add column if not exists video_url text;
alter table eventos add column if not exists wix_galeria_id text unique;
alter table galerias add column if not exists wix_id text unique;
alter table fotos add column if not exists origen_url text;
create unique index if not exists fotos_galeria_origen on fotos (galeria_id, origen_url);
