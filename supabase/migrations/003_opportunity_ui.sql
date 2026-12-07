-- =============================================================================
-- Lumi Flights — Migration 003: campos de UI + exclusão de oportunidades
-- =============================================================================
-- Pré-requisito: 002_monitoring_alerts.sql
-- Acrescenta links de compra/Lumi e soft-delete (excluido_em) em
-- opportunity_fingerprints, para o site listar/abrir/excluir sem encher o BD.
-- =============================================================================

alter table public.opportunity_fingerprints
  add column if not exists publico_id text,
  add column if not exists duracao_minutos integer not null default 0
    check (duracao_minutos >= 0),
  add column if not exists escalas integer not null default 0
    check (escalas >= 0),
  add column if not exists preco_eur_centavos bigint not null default 0
    check (preco_eur_centavos >= 0),
  add column if not exists link_lumi text not null default '',
  add column if not exists link_compra text not null default '',
  add column if not exists fonte_label text not null default '',
  add column if not exists companhia_url text not null default '',
  add column if not exists excluido_em timestamptz null;

comment on column public.opportunity_fingerprints.publico_id is
  'ID usado no deep link do site (/#/oportunidade/<publico_id>).';
comment on column public.opportunity_fingerprints.link_compra is
  'URL para o utilizador abrir e comprar (Google Flights / companhia).';
comment on column public.opportunity_fingerprints.excluido_em is
  'Soft-delete: se preenchido, some da lista do site e não volta a notificar.';

create unique index if not exists opportunity_fingerprints_publico_id_uq
  on public.opportunity_fingerprints (publico_id)
  where publico_id is not null;

create index if not exists opportunity_fingerprints_ativas_idx
  on public.opportunity_fingerprints (preco_total_centavos, last_seen_at desc)
  where excluido_em is null;

-- =============================================================================
-- Fim 003_opportunity_ui.sql
-- =============================================================================
