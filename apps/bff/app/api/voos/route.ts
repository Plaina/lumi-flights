import { resolverConfiguracao } from "@/lib/config/resolve-search";
import { jsonOk, optionsOk } from "@/lib/api/cors";
import type { CompanhiaAerea, FiltrosVoo } from "@/types/flight";
import { buscarVoos, obterFlightProvider } from "@/services/flights/search";

export function OPTIONS() {
  return optionsOk();
}

function parseFiltros(url: URL): FiltrosVoo {
  const preco = url.searchParams.get("precoMaximoEur");
  const duracao = url.searchParams.get("duracaoMaximaMinutos");
  const escalas = url.searchParams.get("escalasMaximas");
  const companhiasParam = url.searchParams.get("companhias");

  return {
    precoMaximoEur: preco ? Number(preco) : null,
    duracaoMaximaMinutos: duracao ? Number(duracao) : null,
    escalasMaximas: escalas ? Number(escalas) : null,
    companhias: companhiasParam
      ? (companhiasParam.split(",").filter(Boolean) as CompanhiaAerea[])
      : [],
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const config = resolverConfiguracao(url.searchParams);
  const filtros = parseFiltros(url);
  const provider = obterFlightProvider();
  const ofertas = await buscarVoos(config, filtros);

  return jsonOk({
    isSimulated: provider.isSimulated,
    provider: provider.nome,
    providers: ofertas
      .map((o) => o.provider)
      .filter((v, i, a) => Boolean(v) && a.indexOf(v) === i),
    configuracao: config,
    total: ofertas.length,
    ofertas,
  });
}
