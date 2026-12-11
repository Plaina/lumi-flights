import { CONFIGURACAO_PADRAO, ROTULOS_AEROPORTO } from "@/lib/config/defaults";
import { AEROPORTOS } from "@/lib/flights/airports";
import { jsonOk, optionsOk } from "@/lib/api/cors";
import { obterFlightProvider } from "@/services/flights/search";

export function OPTIONS() {
  return optionsOk();
}

export function GET() {
  const provider = obterFlightProvider();
  return jsonOk({
    configuracao: CONFIGURACAO_PADRAO,
    isSimulated: provider.isSimulated,
    provider: provider.nome,
    aeroportos: AEROPORTOS,
    rotulosAeroporto: ROTULOS_AEROPORTO,
  });
}
