import type { ConfiguracaoBusca } from "@/types/search-config";
import { isCodigoIata } from "@/lib/flights/airports";
import { CONFIGURACAO_PADRAO } from "./defaults";

/** Monta a configuração de busca a partir de query params (rota editável). */
export function resolverConfiguracao(
  searchParams: URLSearchParams,
): ConfiguracaoBusca {
  const origemParam = searchParams.get("origem")?.trim().toUpperCase() ?? null;
  const destinoParam = searchParams.get("destino")?.trim().toUpperCase() ?? null;

  return {
    ...CONFIGURACAO_PADRAO,
    origem: isCodigoIata(origemParam) ? origemParam : CONFIGURACAO_PADRAO.origem,
    destino: isCodigoIata(destinoParam)
      ? destinoParam
      : CONFIGURACAO_PADRAO.destino,
  };
}
