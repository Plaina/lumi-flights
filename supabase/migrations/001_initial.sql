-- Lumi Flights — schema inicial
-- Persistência para configurações, histórico, oportunidades e preferências de e-mail.
-- Nenhuma compra automática é suportada.

create extension if not exists "pgcrypto";

create table if not exists public.search_configs (
  id uuid primary key default gen_random_uuid(),
  origem text not null check (origem in ('LIS', 'OPO')),
  destino text not null check (destino in ('GIG', 'SDU')),
  data_inicio date not null,
  data_fim date not null,
  adultos integer not null default 2 check (adultos >= 1),
  criancas integer not null default 1 check (criancas >= 0),
  idade_crianca integer null,
  malas_despachadas_por_passageiro integer not null default 2,
  limiar_oportunidade_eur numeric(10, 2) not null default 1800,
  atualizado_em timestamptz not null default now()
);

create table if not exists public.price_snapshots (
  id uuid primary key default gen_random_uuid(),
  origem text not null,
  destino text not null,
  data_ida date not null,
  companhia text not null,
  preco_total_eur numeric(10, 2) not null,
  duracao_minutos integer not null,
  escalas integer not null default 0,
  capturado_em timestamptz not null default now(),
  is_simulated boolean not null default true
);

create index if not exists price_snapshots_capturado_em_idx
  on public.price_snapshots (capturado_em desc);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  oferta_id text not null,
  motivo text not null,
  economia_estimada_eur numeric(10, 2) not null default 0,
  preco_total_eur numeric(10, 2) not null,
  origem text not null,
  destino text not null,
  companhia text not null,
  detectada_em timestamptz not null default now(),
  is_simulated boolean not null default true
);

create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  email text not null default '',
  ativo boolean not null default false,
  limiar_preco_eur numeric(10, 2) not null default 1800,
  frequencia_maxima_horas integer not null default 24,
  atualizado_em timestamptz not null default now()
);

comment on table public.search_configs is 'Configurações de monitorização de voos.';
comment on table public.price_snapshots is 'Histórico de preços capturados (inicialmente simulados).';
comment on table public.opportunities is 'Oportunidades detetadas abaixo do limiar ou com bom custo-benefício.';
comment on table public.notification_preferences is 'Preferências de alerta por e-mail (envio real ainda não ligado).';
