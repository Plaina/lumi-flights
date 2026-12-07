-- =============================================================================
-- Lumi Flights — Migration 002: Sistema de monitorização e alertas
-- =============================================================================
-- Objetivo:
--   Persistir configuração do monitor (limite editável sem republish da app),
--   fingerprints idempotentes de oportunidades, entregas WhatsApp por destinatário
--   e histórico de execuções do agente.
--
-- Regras desta migration:
--   - Valores monetários em CENTAVOS INTEIROS (bigint). Ex.: R$ 9.000,00 = 900000.
--   - NÃO armazenar tokens/API keys WhatsApp nesta (nem noutra) tabela de config.
--     Credenciais ficam só em secrets (BFF env): WHATSAPP_BAILEYS_URL, WHATSAPP_BAILEYS_API_KEY.
--   - Números WhatsApp ficam em tabela própria, com RLS restritiva (só service role).
--   - Bagagem separada: exigida | confirmada | custo adicional (centavos).
--   - Sem compra automática.
--
-- Pré-requisito: 001_initial.sql
-- NÃO executar em produção sem revisão humana.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1) Configuração do monitor (limite de preço alterável via API/dashboard)
-- -----------------------------------------------------------------------------
create table if not exists public.monitor_configs (
  id uuid primary key default gen_random_uuid(),

  -- Monitor ativo/inativo (dashboard)
  ativo boolean not null default false,

  -- Moeda de referência do limiar (BRL nesta fase)
  moeda text not null default 'BRL'
    check (moeda in ('BRL')),

  -- Preço máximo TOTAL dos 3 passageiros, em centavos (ex.: 900000 = R$ 9.000,00)
  -- Alterável sem publicar a app — apenas UPDATE nesta linha via BFF.
  preco_maximo_centavos bigint not null default 1200000
    check (preco_maximo_centavos > 0),

  -- Frequência alvo em minutos (1 hora = 60)
  frequencia_minutos integer not null default 60
    check (frequencia_minutos >= 15),

  -- Rota / período monitorizados
  origem text not null default 'LIS' check (origem in ('LIS', 'OPO')),
  destino text not null default 'GIG' check (destino in ('GIG', 'SDU')),
  data_inicio date not null default '2027-01-01',
  data_fim date not null default '2027-03-31',

  -- Passageiros
  adultos integer not null default 2 check (adultos >= 1),
  criancas integer not null default 1 check (criancas >= 0),
  idade_crianca integer null check (idade_crianca is null or idade_crianca >= 2),

  -- Bagagem exigida pelo utilizador (default: 2 malas × 3 pax = 6)
  malas_exigidas_total integer not null default 6
    check (malas_exigidas_total >= 0),
  malas_exigidas_por_passageiro integer not null default 2
    check (malas_exigidas_por_passageiro >= 0),

  -- Canal de notificação (tokens NÃO vivem aqui)
  canal_notificacao text not null default 'whatsapp'
    check (canal_notificacao in ('whatsapp')),

  -- Uma notificação por oportunidade (regra de produto; entregas por destinatário
  -- são controladas em notification_deliveries)
  uma_notificacao_por_oportunidade boolean not null default true,

  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.monitor_configs is
  'Configuração persistente do monitor de preços. Limite (centavos) editável sem republish. Sem tokens.';
comment on column public.monitor_configs.preco_maximo_centavos is
  'Limiar total do grupo em centavos da moeda (BRL). Ex.: 900000 = R$ 9.000,00.';
comment on column public.monitor_configs.malas_exigidas_total is
  'Total de malas despachadas exigidas (default 6 = 2×3 passageiros).';
comment on column public.monitor_configs.canal_notificacao is
  'Canal lógico. Credenciais Baileys (URL/API key) ficam só em secrets de ambiente.';

-- Apenas uma config “ativa” de produto nesta fase (singleton lógico via seed).
create unique index if not exists monitor_configs_singleton_ativo_idx
  on public.monitor_configs ((ativo))
  where ativo = true;

create index if not exists monitor_configs_atualizado_em_idx
  on public.monitor_configs (atualizado_em desc);

-- -----------------------------------------------------------------------------
-- 2) Destinatários WhatsApp (PII) — sem tokens; acesso via service role
-- -----------------------------------------------------------------------------
create table if not exists public.monitor_recipients (
  id uuid primary key default gen_random_uuid(),
  monitor_config_id uuid not null
    references public.monitor_configs (id) on delete cascade,

  -- Até 2 destinatários por config (ordem 1 e 2)
  ordem smallint not null check (ordem in (1, 2)),

  -- E.164, ex.: +5511999999999 — NÃO é token; é PII protegida por RLS
  telefone_e164 text not null
    check (telefone_e164 ~ '^\+[1-9][0-9]{7,14}$'),

  rotulo text not null default '',
  ativo boolean not null default true,

  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),

  constraint monitor_recipients_config_ordem_uq unique (monitor_config_id, ordem),
  constraint monitor_recipients_config_telefone_uq unique (monitor_config_id, telefone_e164)
);

comment on table public.monitor_recipients is
  'Números WhatsApp (E.164) do monitor. PII. Sem tokens Meta/WhatsApp. RLS: sem acesso anon.';
comment on column public.monitor_recipients.telefone_e164 is
  'Número em formato E.164. Nunca confundir com WHATSAPP_BAILEYS_API_KEY.';

create index if not exists monitor_recipients_config_idx
  on public.monitor_recipients (monitor_config_id);

create index if not exists monitor_recipients_ativos_idx
  on public.monitor_recipients (monitor_config_id)
  where ativo = true;

-- -----------------------------------------------------------------------------
-- 3) Fingerprints de oportunidade (unicidade / idempotência)
-- -----------------------------------------------------------------------------
create table if not exists public.opportunity_fingerprints (
  id uuid primary key default gen_random_uuid(),

  -- Chave canónica única (hash ou string normalizada). Controle de unicidade.
  fingerprint text not null,

  origem text not null,
  destino text not null,
  data_partida timestamptz not null,
  companhia text not null,
  numero_voo text not null default '',
  itinerario_key text not null default '',
  classe_tarifaria text not null default 'unknown',

  -- Bagagem: exigida vs confirmada vs custo extra (centavos)
  bagagem_exigida_malas integer not null default 0
    check (bagagem_exigida_malas >= 0),
  bagagem_confirmada_malas integer not null default 0
    check (bagagem_confirmada_malas >= 0),
  bagagem_custo_adicional_centavos bigint not null default 0
    check (bagagem_custo_adicional_centavos >= 0),

  -- Preço total do grupo (3 pax) em centavos + custo bagagem confirmado
  preco_passagens_centavos bigint not null check (preco_passagens_centavos >= 0),
  preco_total_centavos bigint not null check (preco_total_centavos >= 0),
  moeda text not null default 'BRL' check (moeda in ('BRL')),

  disponibilidade_confirmada boolean not null default false,
  is_simulated boolean not null default true,

  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),

  constraint opportunity_fingerprints_fingerprint_uq unique (fingerprint)
);

comment on table public.opportunity_fingerprints is
  'Oportunidades detetadas com fingerprint único (origem, destino, horário, companhia, voo, itinerário, classe, bagagem).';
comment on column public.opportunity_fingerprints.fingerprint is
  'Identificador idempotente. UNIQUE impede reprocessar a mesma oportunidade.';
comment on column public.opportunity_fingerprints.bagagem_exigida_malas is
  'Malas exigidas pela config do utilizador.';
comment on column public.opportunity_fingerprints.bagagem_confirmada_malas is
  'Malas confirmadas na tarifa. Não assumir inclusão sem confirmação.';
comment on column public.opportunity_fingerprints.bagagem_custo_adicional_centavos is
  'Custo extra de bagagem confirmado, em centavos. 0 se incluído no preço.';
comment on column public.opportunity_fingerprints.preco_total_centavos is
  'Total do grupo (passagens + bagagem confirmada), em centavos.';

create index if not exists opportunity_fingerprints_rota_partida_idx
  on public.opportunity_fingerprints (origem, destino, data_partida);

create index if not exists opportunity_fingerprints_last_seen_idx
  on public.opportunity_fingerprints (last_seen_at desc);

create index if not exists opportunity_fingerprints_preco_idx
  on public.opportunity_fingerprints (preco_total_centavos);

-- -----------------------------------------------------------------------------
-- 4) Entregas de notificação — status individual por destinatário
-- -----------------------------------------------------------------------------
create table if not exists public.notification_deliveries (
  id uuid primary key default gen_random_uuid(),

  fingerprint_id uuid not null
    references public.opportunity_fingerprints (id) on delete cascade,
  recipient_id uuid not null
    references public.monitor_recipients (id) on delete cascade,

  -- Status por destinatário (falha num número NÃO implica reenvio do outro)
  status text not null default 'pending'
    check (status in ('pending', 'sent', 'failed', 'skipped')),

  -- Provider: serviço Baileys externo (Plaina / porta 3003), não Cloud API Meta
  provider text not null default 'whatsapp_baileys'
    check (provider in ('whatsapp_baileys')),

  -- IDs externos do provider (não é API key)
  provider_message_id text null,
  error_code text null,
  error_message text null,

  attempted_at timestamptz null,
  sent_at timestamptz null,
  criado_em timestamptz not null default now(),

  -- Uma linha por (oportunidade, destinatário) → idempotência de envio
  constraint notification_deliveries_fingerprint_recipient_uq
    unique (fingerprint_id, recipient_id)
);

comment on table public.notification_deliveries is
  'Histórico de envio WhatsApp por destinatário. Idempotente por fingerprint+recipient.';
comment on column public.notification_deliveries.status is
  'pending|sent|failed|skipped. Falha de A não reenvia B.';
comment on column public.notification_deliveries.provider is
  'whatsapp_baileys = POST /send no serviço Plaina (WHATSAPP_BAILEYS_URL).';
comment on column public.notification_deliveries.provider_message_id is
  'ID da mensagem no provider. Nunca armazenar WHATSAPP_BAILEYS_API_KEY.';

create index if not exists notification_deliveries_fingerprint_idx
  on public.notification_deliveries (fingerprint_id);

create index if not exists notification_deliveries_recipient_idx
  on public.notification_deliveries (recipient_id);

create index if not exists notification_deliveries_status_idx
  on public.notification_deliveries (status);

create index if not exists notification_deliveries_criado_em_idx
  on public.notification_deliveries (criado_em desc);

-- -----------------------------------------------------------------------------
-- 5) Execuções do agente (cron / run manual)
-- -----------------------------------------------------------------------------
create table if not exists public.monitor_runs (
  id uuid primary key default gen_random_uuid(),
  monitor_config_id uuid not null
    references public.monitor_configs (id) on delete cascade,

  status text not null default 'running'
    check (status in ('running', 'success', 'error')),

  started_at timestamptz not null default now(),
  finished_at timestamptz null,

  ofertas_pesquisadas integer not null default 0 check (ofertas_pesquisadas >= 0),
  ofertas_elegiveis integer not null default 0 check (ofertas_elegiveis >= 0),
  notificacoes_enviadas integer not null default 0 check (notificacoes_enviadas >= 0),
  notificacoes_falhadas integer not null default 0 check (notificacoes_falhadas >= 0),

  -- Detalhe de erros (JSON), sem secrets
  erros jsonb not null default '[]'::jsonb,

  -- Lock leve anti-concorrência: no máximo um 'running' por config
  constraint monitor_runs_ofertas_coerentes_chk
    check (ofertas_elegiveis <= ofertas_pesquisadas)
);

comment on table public.monitor_runs is
  'Registo de cada execução do monitor (cron 1h ou manual).';
comment on column public.monitor_runs.erros is
  'Lista JSON de erros da execução. Não incluir tokens nem payloads sensíveis.';

create index if not exists monitor_runs_config_started_idx
  on public.monitor_runs (monitor_config_id, started_at desc);

create index if not exists monitor_runs_status_idx
  on public.monitor_runs (status);

-- No máximo uma execução "running" por configuração (anti-duplicação)
create unique index if not exists monitor_runs_one_running_per_config_idx
  on public.monitor_runs (monitor_config_id)
  where status = 'running';

-- -----------------------------------------------------------------------------
-- 6) RLS — proteger PII e impedir acesso anon às tabelas sensíveis
-- -----------------------------------------------------------------------------
alter table public.monitor_configs enable row level security;
alter table public.monitor_recipients enable row level security;
alter table public.opportunity_fingerprints enable row level security;
alter table public.notification_deliveries enable row level security;
alter table public.monitor_runs enable row level security;

-- Sem policies para roles anon/authenticated → acesso apenas via service role (BFF/Edge).
-- (O service role do Supabase bypassa RLS.)

comment on table public.monitor_recipients is
  'Números WhatsApp (E.164). PII. RLS ativo; sem policy pública. Acesso: service role.';

-- -----------------------------------------------------------------------------
-- 7) Seed inicial (config default — sem números WhatsApp)
-- -----------------------------------------------------------------------------
insert into public.monitor_configs (
  ativo,
  moeda,
  preco_maximo_centavos,
  frequencia_minutos,
  origem,
  destino,
  data_inicio,
  data_fim,
  adultos,
  criancas,
  idade_crianca,
  malas_exigidas_total,
  malas_exigidas_por_passageiro,
  canal_notificacao,
  uma_notificacao_por_oportunidade
)
select
  false,
  'BRL',
  1200000, -- R$ 12.000,00
  60,
  'LIS',
  'GIG',
  '2027-01-01',
  '2027-03-31',
  2,
  1,
  11,
  6,
  2,
  'whatsapp',
  true
where not exists (select 1 from public.monitor_configs);

-- -----------------------------------------------------------------------------
-- 8) Trigger atualizado_em
-- -----------------------------------------------------------------------------
create or replace function public.set_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists monitor_configs_set_atualizado_em on public.monitor_configs;
create trigger monitor_configs_set_atualizado_em
  before update on public.monitor_configs
  for each row execute function public.set_atualizado_em();

drop trigger if exists monitor_recipients_set_atualizado_em on public.monitor_recipients;
create trigger monitor_recipients_set_atualizado_em
  before update on public.monitor_recipients
  for each row execute function public.set_atualizado_em();

-- =============================================================================
-- Fim 002_monitoring_alerts.sql
-- =============================================================================
