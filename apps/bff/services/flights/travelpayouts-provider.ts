import { nomeCompanhia } from "@/lib/flights/airline-names";
import { datasNoPeriodo } from "@/lib/flights/dates";
import type { FiltrosVoo, OfertaVoo, SegmentoVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import type { FlightProvider } from "./provider";

/**
 * Travelpayouts / Aviasales Data API (grátis para afiliados).
 * https://api.travelpayouts.com/aviasales/v3/prices_for_dates
 * Preços em cache (~48h) — bom complemento ao Google Flights (SerpAPI).
 */
function apiToken(): string | null {
  return (
    process.env.TRAVELPAYOUTS_TOKEN?.trim() ||
    process.env.TRAVELPAYOUTS_API_TOKEN?.trim() ||
    null
  );
}

function marker(): string | null {
  return process.env.TRAVELPAYOUTS_MARKER?.trim() || null;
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

type TpRow = {
  origin?: string;
  destination?: string;
  origin_airport?: string;
  destination_airport?: string;
  departure_at?: string;
  return_at?: string | null;
  airline?: string;
  flight_number?: string | number;
  price?: number;
  transfers?: number;
  duration?: number;
  duration_to?: number;
  link?: string;
};

export class TravelpayoutsFlightProvider implements FlightProvider {
  readonly nome = "TravelpayoutsFlightProvider";
  readonly isSimulated = false;

  static isConfigured(): boolean {
    return Boolean(apiToken());
  }

  async buscarOfertas(
    config: ConfiguracaoBusca,
    filtros?: FiltrosVoo,
  ): Promise<OfertaVoo[]> {
    const token = apiToken();
    if (!token) return [];

    const datas = datasNoPeriodo(config.dataInicio, config.dataFim, 6);
    const pax =
      config.passageiros.adultos + config.passageiros.criancas || 1;
    const ofertas: OfertaVoo[] = [];
    const markerId = marker();

    for (const dataIda of datas) {
      const params = new URLSearchParams({
        origin: config.origem,
        destination: config.destino,
        departure_at: dataIda,
        one_way: "true",
        sorting: "price",
        direct: "false",
        currency: "brl",
        market: "br",
        limit: "30",
        token,
      });

      const res = await fetch(
        `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${params}`,
        {
          headers: {
            Accept: "application/json",
            "X-Access-Token": token,
          },
        },
      );

      if (!res.ok) {
        console.error(`[travelpayouts] ${dataIda} HTTP ${res.status}`);
        continue;
      }

      const json = (await res.json()) as {
        success?: boolean;
        data?: TpRow[];
        error?: string;
      };

      if (json.success === false || json.error) {
        console.error(`[travelpayouts] ${dataIda}: ${json.error || "falha"}`);
        continue;
      }

      for (const row of json.data || []) {
        const price = Number(row.price);
        if (!Number.isFinite(price) || price <= 0) continue;

        const origem = row.origin_airport || row.origin || config.origem;
        const destino =
          row.destination_airport || row.destination || config.destino;
        const partidaIso = row.departure_at || `${dataIda}T12:00:00`;
        const dataOferta = partidaIso.slice(0, 10);
        const airline = nomeCompanhia(row.airline || "");
        const numero = `${row.airline || "XX"}${row.flight_number || ""}`.replace(
          /\s+/g,
          "",
        );
        const duracao = Number(row.duration_to || row.duration || 0);
        const escalas = Number(row.transfers || 0);
        // Preço da API costuma ser por pessoa; produto monitoriza total do grupo.
        const totalGrupo = price * pax;

        const segmentos: SegmentoVoo[] = [
          {
            origem,
            destino,
            partida: partidaIso,
            chegada: partidaIso,
            companhia: airline,
            numeroVoo: numero || `TP${ofertas.length + 1}`,
            duracaoMinutos: duracao,
          },
        ];

        let deepLink = row.link
          ? row.link.startsWith("http")
            ? row.link
            : `https://www.aviasales.com${row.link}`
          : undefined;
        if (deepLink && markerId && !deepLink.includes("marker=")) {
          deepLink += (deepLink.includes("?") ? "&" : "?") + `marker=${markerId}`;
        }

        ofertas.push({
          id: `tp-${origem}-${destino}-${dataOferta}-${numero}-${Math.round(totalGrupo)}`,
          origem: config.origem,
          destino: config.destino,
          dataIda: dataOferta,
          dataVolta: null,
          companhiaPrincipal: airline,
          precoTotalEur: totalGrupo,
          precoPorPassageiroEur: price,
          moeda: "BRL",
          duracaoTotalMinutos: duracao,
          escalas,
          segmentos,
          bagagemIncluida: false,
          malasDespachadasPorPassageiro:
            config.bagagem.malasDespachadasPorPassageiro,
          isSimulated: false,
          capturadoEm: new Date().toISOString(),
          provider: "travelpayouts",
        });
      }
    }

    return aplicarFiltros(
      ofertas.sort((a, b) => a.precoTotalEur - b.precoTotalEur),
      filtros,
    );
  }
}
