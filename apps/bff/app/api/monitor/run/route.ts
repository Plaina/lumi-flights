import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";
import { resolverConfiguracao } from "@/lib/config/resolve-search";
import { jsonError, jsonOk, optionsOk } from "@/lib/api/cors";
import { executarMonitor } from "@/services/monitoring/flight-monitor";

export function OPTIONS() {
  return optionsOk();
}

/**
 * Dispara um ciclo do monitor (manual ou futuro cron).
 * POST /api/monitor/run
 * Query opcional: ?origem=LIS&destino=GIG
 */
export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const config =
      url.searchParams.has("origem") || url.searchParams.has("destino")
        ? resolverConfiguracao(url.searchParams)
        : CONFIGURACAO_PADRAO;

    const resultado = await executarMonitor(config);
    return jsonOk(resultado);
  } catch (err) {
    return jsonError(
      err instanceof Error ? err.message : "Falha ao executar o monitor.",
      500,
    );
  }
}

export async function GET(request: Request) {
  // Permite testar no browser também
  return POST(request);
}
