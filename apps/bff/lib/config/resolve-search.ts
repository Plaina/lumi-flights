import type { AeroportoDestino, AeroportoOrigem } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import { CONFIGURACAO_PADRAO } from "./defaults";

function isOrigem(valor: string | null): valor is AeroportoOrigem {
  return valor === "LIS" || valor === "OPO";
}

function isDestino(valor: string | null): valor is AeroportoDestino {
  return valor === "GIG" || valor === "SDU";
}

/** Monta a configuração de busca a partir de query params (rota editável). */
export function resolverConfiguracao(
  searchParams: URLSearchParams,
): ConfiguracaoBusca {
  const origemParam = searchParams.get("origem");
  const destinoParam = searchParams.get("destino");

  return {
    ...CONFIGURACAO_PADRAO,
    origem: isOrigem(origemParam) ? origemParam : CONFIGURACAO_PADRAO.origem,
    destino: isDestino(destinoParam)
      ? destinoParam
      : CONFIGURACAO_PADRAO.destino,
  };
}
