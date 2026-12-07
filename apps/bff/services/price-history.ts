import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";
import type { InstantaneoPreco } from "@/types/price-history";
import type { ConfiguracaoBusca } from "@/types/search-config";
import { buscarVoos } from "./flights/search";

/**
 * Gera histórico simulado a partir das ofertas mock.
 * Quando o Supabase estiver configurado, esta função poderá ler de `price_snapshots`.
 */
export async function listarHistoricoPrecos(
  config: ConfiguracaoBusca = CONFIGURACAO_PADRAO,
): Promise<InstantaneoPreco[]> {
  const ofertas = await buscarVoos(config);
  // Âncora fixa para histórico simulado (evita new Date() no prerender).
  const ancoraMs = Date.parse("2026-12-04T12:00:00.000Z");

  return ofertas.flatMap((oferta, ofertaIndex) =>
    [0, 1, 2, 3, 4].map((dia) => {
      const oscilacao = ((ofertaIndex + 1) * 37 + dia * 19) % 180 - 80;
      const capturado = new Date(ancoraMs - dia * 24 * 60 * 60 * 1000);

      return {
        id: `hist-${oferta.id}-d${dia}`,
        origem: oferta.origem,
        destino: oferta.destino,
        dataIda: oferta.dataIda,
        companhia: oferta.companhiaPrincipal,
        precoTotalEur: Math.max(1200, oferta.precoTotalEur + oscilacao),
        duracaoMinutos: oferta.duracaoTotalMinutos,
        escalas: oferta.escalas,
        capturadoEm: capturado.toISOString(),
        isSimulated: true as const,
      };
    }),
  ).sort(
    (a, b) =>
      new Date(b.capturadoEm).getTime() - new Date(a.capturadoEm).getTime(),
  );
}
