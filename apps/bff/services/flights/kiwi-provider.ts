import { nomeCompanhia } from "@/lib/flights/airline-names";
import { datasNoPeriodo } from "@/lib/flights/dates";
import type { FiltrosVoo, OfertaVoo, SegmentoVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import type { FlightProvider } from "./provider";

/**
 * Kiwi Tequila (search.kiwi.com / tequila-api).
 * Requer TEQUILA_API_KEY (header apikey).
 */
function apiKey(): string | null {
  return (
    process.env.TEQUILA_API_KEY?.trim() ||
    process.env.KIWI_API_KEY?.trim() ||
    null
  );
}

function baseUrl(): string {
  return (
    process.env.TEQUILA_API_URL?.trim() ||
    "https://tequila-api.kiwi.com"
  ).replace(/\/$/, "");
}

function yymmdd(isoDate: string): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function aplicarFiltros(ofertas: OfertaVoo[], filtros?: FiltrosVoo): OfertaVoo[] {
  if (!filtros) return ofertas;
  return ofertas.filter((o) => {
    if (filtros.precoMaximoEur != null && o.precoTotalEur > filtros.precoMaximoEur)
      return false;
    if (filtros.escalasMaximas != null && o.escalas > filtros.escalasMaximas)
      return false;
    if (
      filtros.duracaoMaximaMinutos != null &&
      o.duracaoTotalMinutos > filtros.duracaoMaximaMinutos
    )
      return false;
    return true;
  });
}

export class KiwiFlightProvider implements FlightProvider {
  readonly nome = "KiwiFlightProvider";
  readonly isSimulated = false;

  static isConfigured(): boolean {
    return Boolean(apiKey());
  }

  async buscarOfertas(
    config: ConfiguracaoBusca,
    filtros?: FiltrosVoo,
  ): Promise<OfertaVoo[]> {
    const key = apiKey();
    if (!key) return [];

    const datas = datasNoPeriodo(config.dataInicio, config.dataFim, 1);
    // Kiwi aceita range date_from / date_to
    const dateFrom = yymmdd(config.dataInicio);
    const dateTo = yymmdd(config.dataFim || datas[datas.length - 1]);
    const adults = config.passageiros.adultos;
    const children = config.passageiros.criancas;

    const params = new URLSearchParams({
      fly_from: config.origem,
      fly_to: config.destino,
      date_from: dateFrom,
      date_to: dateTo,
      adults: String(adults),
      children: String(children),
      curr: "EUR",
      limit: "30",
      sort: "price",
      flight_type: "oneway",
    });

    const res = await fetch(`${baseUrl()}/v2/search?${params}`, {
      headers: { apikey: key, Accept: "application/json" },
    });

    if (!res.ok) {
      console.error(`[kiwi] HTTP ${res.status}`);
      return [];
    }

    const json = (await res.json()) as {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data?: any[];
    };

    const pax = adults + children || 1;
    const ofertas: OfertaVoo[] = [];

    for (const row of json.data || []) {
      const route = row.route || [];
      const segmentos: SegmentoVoo[] = route.map(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (r: any, idx: number) => ({
          origem: r.flyFrom || "",
          destino: r.flyTo || "",
          partida: r.local_departure || new Date((r.dTime || 0) * 1000).toISOString(),
          chegada: r.local_arrival || new Date((r.aTime || 0) * 1000).toISOString(),
          companhia: nomeCompanhia(r.airline || ""),
          numeroVoo: `${r.airline || "XX"}${r.flight_no || idx + 1}`,
          duracaoMinutos: Math.max(
            0,
            Math.round(((r.aTimeUTC || r.aTime || 0) - (r.dTimeUTC || r.dTime || 0)) / 60),
          ),
        }),
      );

      if (!segmentos.length) continue;
      const price = Number(row.price || 0);

      ofertas.push({
        id: `kiwi-${row.id || row.booking_token || `${config.origem}-${segmentos[0].partida}`}`,
        origem: config.origem,
        destino: config.destino,
        dataIda: (segmentos[0].partida || "").slice(0, 10),
        dataVolta: null,
        companhiaPrincipal: segmentos[0].companhia,
        precoTotalEur: price,
        precoPorPassageiroEur: price / pax,
        duracaoTotalMinutos: Number(row.duration?.total || 0) / 60 ||
          segmentos.reduce((a, s) => a + s.duracaoMinutos, 0),
        escalas: Math.max(0, Number(row.pnr_count || segmentos.length) - 1),
        segmentos,
        bagagemIncluida: Boolean(row.baglimit?.hold_weight),
        malasDespachadasPorPassageiro:
          config.bagagem.malasDespachadasPorPassageiro,
        isSimulated: false,
        capturadoEm: new Date().toISOString(),
        provider: "kiwi",
      });
    }

    return aplicarFiltros(
      ofertas.sort((a, b) => a.precoTotalEur - b.precoTotalEur),
      filtros,
    );
  }
}
