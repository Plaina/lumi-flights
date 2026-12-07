import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type EstadoSupabase =
  | { estado: "nao_configurado"; detalhe: string }
  | { estado: "sem_tabelas"; detalhe: string }
  | { estado: "ligado"; detalhe: string }
  | { estado: "erro"; detalhe: string };

export async function verificarLigacaoSupabase(): Promise<EstadoSupabase> {
  if (!isSupabaseConfigured()) {
    return {
      estado: "nao_configurado",
      detalhe:
        "Falta NEXT_PUBLIC_SUPABASE_URL válida (https://....supabase.co) no .env.local.",
    };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return {
      estado: "nao_configurado",
      detalhe: "Cliente Supabase indisponível.",
    };
  }

  const { error } = await supabase
    .from("search_configs")
    .select("id")
    .limit(1);

  if (error) {
    if (
      error.message.toLowerCase().includes("does not exist") ||
      error.code === "42P01" ||
      error.message.toLowerCase().includes("schema cache")
    ) {
      return {
        estado: "sem_tabelas",
        detalhe:
          "Ligação OK, mas as tabelas ainda não existem. Execute 001_initial.sql, 002_monitoring_alerts.sql e 003_opportunity_ui.sql no SQL Editor.",
      };
    }

    return {
      estado: "erro",
      detalhe: error.message,
    };
  }

  const fingerprints = await supabase
    .from("opportunity_fingerprints")
    .select("id")
    .limit(1);

  if (fingerprints.error) {
    if (
      fingerprints.error.message.toLowerCase().includes("does not exist") ||
      fingerprints.error.code === "42P01" ||
      fingerprints.error.message.toLowerCase().includes("schema cache")
    ) {
      return {
        estado: "sem_tabelas",
        detalhe:
          "Tabelas base OK. Falta migration 002/003 (opportunity_fingerprints). Execute supabase/migrations/002_monitoring_alerts.sql e 003_opportunity_ui.sql.",
      };
    }
    return {
      estado: "erro",
      detalhe: fingerprints.error.message,
    };
  }

  // Colunas de UI (003)
  const ui = await supabase
    .from("opportunity_fingerprints")
    .select("publico_id, excluido_em")
    .limit(1);

  if (ui.error) {
    return {
      estado: "sem_tabelas",
      detalhe:
        "Falta migration 003_opportunity_ui.sql (colunas publico_id / excluido_em).",
    };
  }

  return {
    estado: "ligado",
    detalhe: "Supabase ligado — monitor e exclusão de oportunidades prontos.",
  };
}
