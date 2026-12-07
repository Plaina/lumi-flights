import { resolverConfiguracao } from "@/lib/config/resolve-search";
import { jsonOk, optionsOk } from "@/lib/api/cors";
import { listarHistoricoPrecos } from "@/services/price-history";

export function OPTIONS() {
  return optionsOk();
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const config = resolverConfiguracao(url.searchParams);
  const historico = await listarHistoricoPrecos(config);

  return jsonOk({
    isSimulated: true,
    configuracao: config,
    total: historico.length,
    historico,
  });
}
