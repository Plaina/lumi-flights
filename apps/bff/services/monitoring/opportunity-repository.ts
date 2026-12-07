/**
 * Persistência de oportunidades em Supabase (opportunity_fingerprints).
 * Fallback: store em memória quando Supabase não está configurado / falha.
 */

import { MONITOR_DEFAULTS } from "@/lib/config/monitor-defaults";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import {
  guardarOportunidade,
  jaNotificado as jaNotificadoMemoria,
  listarOportunidadesGuardadas,
  marcarNotificado as marcarNotificadoMemoria,
  obterOportunidade as obterOportunidadeMemoria,
  removerOportunidadeMemoria,
  type OportunidadeAlertavel,
} from "./store";

type FingerprintRow =
  Database["public"]["Tables"]["opportunity_fingerprints"]["Row"];
type FingerprintInsert =
  Database["public"]["Tables"]["opportunity_fingerprints"]["Insert"];

function rowParaOportunidade(row: FingerprintRow): OportunidadeAlertavel {
  const dataIda = row.data_partida.slice(0, 10);
  return {
    id: row.publico_id || row.id,
    fingerprint: row.fingerprint,
    origem: row.origem,
    destino: row.destino,
    dataIda,
    companhia: row.companhia,
    numeroVoo: row.numero_voo,
    escalas: row.escalas,
    duracaoMinutos: row.duracao_minutos,
    precoEurCentavos: row.preco_eur_centavos,
    precoBrlCentavos: row.preco_total_centavos,
    bagagemExigidaMalas: row.bagagem_exigida_malas,
    bagagemConfirmadaMalas: row.bagagem_confirmada_malas,
    bagagemCustoAdicionalCentavos: row.bagagem_custo_adicional_centavos,
    disponibilidadeConfirmada: row.disponibilidade_confirmada,
    isSimulated: true,
    link:
      row.link_lumi ||
      `${MONITOR_DEFAULTS.publicWebUrl}/#/oportunidade/${encodeURIComponent(row.publico_id || row.id)}`,
    linkCompra: row.link_compra,
    fonteLabel: row.fonte_label,
    companhiaUrl: row.companhia_url,
    detectadaEm: row.first_seen_at,
  };
}

function oportunidadeParaInsert(
  op: OportunidadeAlertavel,
): FingerprintInsert {
  const dataPartida = `${op.dataIda}T11:30:00.000Z`;
  return {
    fingerprint: op.fingerprint,
    origem: op.origem,
    destino: op.destino,
    data_partida: dataPartida,
    companhia: op.companhia,
    numero_voo: op.numeroVoo,
    itinerario_key: "",
    classe_tarifaria: "economy",
    bagagem_exigida_malas: op.bagagemExigidaMalas,
    bagagem_confirmada_malas: op.bagagemConfirmadaMalas,
    bagagem_custo_adicional_centavos: op.bagagemCustoAdicionalCentavos,
    preco_passagens_centavos: op.precoBrlCentavos - op.bagagemCustoAdicionalCentavos,
    preco_total_centavos: op.precoBrlCentavos,
    moeda: "BRL",
    disponibilidade_confirmada: op.disponibilidadeConfirmada,
    is_simulated: true,
    publico_id: op.id,
    duracao_minutos: op.duracaoMinutos,
    escalas: op.escalas,
    preco_eur_centavos: op.precoEurCentavos,
    link_lumi: op.link,
    link_compra: op.linkCompra,
    fonte_label: op.fonteLabel,
    companhia_url: op.companhiaUrl,
    excluido_em: null,
    last_seen_at: new Date().toISOString(),
  };
}

export async function jaNotificadoPersistido(
  fingerprint: string,
): Promise<boolean> {
  if (jaNotificadoMemoria(fingerprint)) return true;
  if (!isSupabaseConfigured()) return false;

  const supabase = createServerSupabaseClient();
  if (!supabase) return false;

  const { data, error } = await supabase
    .from("opportunity_fingerprints")
    .select("id, excluido_em")
    .eq("fingerprint", fingerprint)
    .maybeSingle();

  if (error || !data) return false;
  // Existe no BD (mesmo excluída) → não reprocessar / não reenviar WhatsApp
  return true;
}

export async function guardarOportunidadePersistida(
  op: OportunidadeAlertavel,
): Promise<void> {
  guardarOportunidade(op);

  if (!isSupabaseConfigured()) return;
  const supabase = createServerSupabaseClient();
  if (!supabase) return;

  const payload = oportunidadeParaInsert(op);
  // Cast: tipagem manual do Database sem Relationships geradas pelo CLI.
  const { error } = await supabase.from("opportunity_fingerprints").upsert(
    payload as never,
    { onConflict: "fingerprint" },
  );

  if (error) {
    console.error("[oportunidades] falha ao guardar no Supabase:", error.message);
  }
}

export async function marcarNotificadoPersistido(
  fingerprint: string,
): Promise<void> {
  marcarNotificadoMemoria(fingerprint);
  // A linha em opportunity_fingerprints já cobre idempotência.
}

export async function obterOportunidadePersistida(
  id: string,
): Promise<OportunidadeAlertavel | null> {
  const memoria = obterOportunidadeMemoria(id);
  if (memoria) return memoria;

  if (!isSupabaseConfigured()) return null;
  const supabase = createServerSupabaseClient();
  if (!supabase) return null;

  const porPublico = await supabase
    .from("opportunity_fingerprints")
    .select("*")
    .eq("publico_id", id)
    .is("excluido_em", null)
    .maybeSingle();

  if (!porPublico.error && porPublico.data) {
    return rowParaOportunidade(porPublico.data);
  }

  const porId = await supabase
    .from("opportunity_fingerprints")
    .select("*")
    .eq("id", id)
    .is("excluido_em", null)
    .maybeSingle();

  if (porId.error || !porId.data) return null;
  return rowParaOportunidade(porId.data);
}

export async function listarOportunidadesPersistidas(opts?: {
  origem?: string;
  destino?: string;
  precoMaximoCentavos?: number;
}): Promise<OportunidadeAlertavel[]> {
  const limiar =
    opts?.precoMaximoCentavos ?? MONITOR_DEFAULTS.sitePrecoMaximoCentavos;

  if (!isSupabaseConfigured()) {
    return listarOportunidadesGuardadas().filter(
      (o) =>
        o.precoBrlCentavos <= limiar &&
        (!opts?.origem || o.origem === opts.origem) &&
        (!opts?.destino || o.destino === opts.destino),
    );
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return listarOportunidadesGuardadas().filter(
      (o) => o.precoBrlCentavos <= limiar,
    );
  }

  let query = supabase
    .from("opportunity_fingerprints")
    .select("*")
    .is("excluido_em", null)
    .lte("preco_total_centavos", limiar)
    .order("preco_total_centavos", { ascending: true });

  if (opts?.origem) query = query.eq("origem", opts.origem);
  if (opts?.destino) query = query.eq("destino", opts.destino);

  const { data, error } = await query;
  if (error) {
    console.error("[oportunidades] falha ao listar no Supabase:", error.message);
    return listarOportunidadesGuardadas().filter(
      (o) => o.precoBrlCentavos <= limiar,
    );
  }

  return (data ?? []).map(rowParaOportunidade);
}

/**
 * Soft-delete: remove da lista do site e impede reenvio.
 * Retorna true se marcou exclusão (ou já estava excluída / só memória).
 */
export async function excluirOportunidadePersistida(
  id: string,
): Promise<{ ok: boolean; motivo: string }> {
  // Memória
  const memoria = obterOportunidadeMemoria(id);
  // Não há API de delete na Map exportada — re-guardar com flag não existe;
  // removemos via delete interno ao atualizar store se necessário.

  if (!isSupabaseConfigured()) {
    if (!memoria) {
      return {
        ok: false,
        motivo: "Oportunidade não encontrada (Supabase não configurado).",
      };
    }
    removerOportunidadeMemoria(id);
    return { ok: true, motivo: "Removida da memória local." };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, motivo: "Cliente Supabase indisponível." };
  }

  const agora = new Date().toISOString();
  removerOportunidadeMemoria(id);

  const patch = { excluido_em: agora } as never;

  const updatePorPublico = await supabase
    .from("opportunity_fingerprints")
    .update(patch)
    .eq("publico_id", id)
    .is("excluido_em", null)
    .select("id");

  if (updatePorPublico.error) {
    return { ok: false, motivo: updatePorPublico.error.message };
  }

  if ((updatePorPublico.data?.length ?? 0) > 0) {
    return { ok: true, motivo: "Oportunidade excluída do banco." };
  }

  const updatePorId = await supabase
    .from("opportunity_fingerprints")
    .update(patch)
    .eq("id", id)
    .is("excluido_em", null)
    .select("id");

  if (updatePorId.error) {
    return { ok: false, motivo: updatePorId.error.message };
  }

  if ((updatePorId.data?.length ?? 0) > 0) {
    return { ok: true, motivo: "Oportunidade excluída do banco." };
  }

  return {
    ok: false,
    motivo: "Oportunidade não encontrada ou já excluída.",
  };
}
