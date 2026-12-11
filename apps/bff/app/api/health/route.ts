import { jsonOk, optionsOk } from "@/lib/api/cors";
import {
  listarProvidersConfigurados,
  obterFlightProvider,
} from "@/services/flights/search";

export function OPTIONS() {
  return optionsOk();
}

export function GET() {
  const provider = obterFlightProvider();
  const configurados = listarProvidersConfigurados();
  const dadosSimulados = provider.isSimulated;

  return jsonOk({
    servico: "lumi-flights-bff",
    estado: "ok",
    dadosSimulados,
    provider: provider.nome,
    providers: configurados,
    mensagem: dadosSimulados
      ? "BFF activo em modo mock — defina DUFFEL_API_KEY ou SERPAPI_API_KEY."
      : `BFF activo com APIs reais: ${configurados.join(", ")}.`,
  });
}
