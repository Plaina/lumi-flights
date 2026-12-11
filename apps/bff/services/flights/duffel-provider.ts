import { nomeCompanhia } from "@/lib/flights/airline-names";
import { datasNoPeriodo, parseDuracaoIso } from "@/lib/flights/dates";
import type { FiltrosVoo, OfertaVoo, SegmentoVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import type { FlightProvider } from "./provider";

const DUFFEL_URL = "https://api.duffel.com";

function apiKey(): string | null {
  return process.env.DUFFEL_API_KEY?.trim() || null;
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

export class DuffelFlightProvider implements FlightProvider {
  readonly nome = "DuffelFlightProvider";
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

    const datas = datasNoPeriodo(config.dataInicio, config.dataFim, 4);
    const ofertas: OfertaVoo[] = [];
    const passengers: Array<{ type: "adult" | "child" }> = [
      ...Array.from({ length: config.passageiros.adultos }, () => ({
        type: "adult" as const,
      })),
      ...Array.from({ length: config.passageiros.criancas }, () => ({
        type: "child" as const,
      })),
    ];

    for (const dataIda of datas) {
      const res = await fetch(`${DUFFEL_URL}/air/offer_requests`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Duffel-Version": "v2",
          Accept: "application/json",
        },
        body: JSON.stringify({
          data: {
            slices: [
              {
                origin: config.origem,
                destination: config.destino,
                departure_date: dataIda,
              },
            ],
            passengers,
            cabin_class: "economy",
          },
        }),
      });

      if (!res.ok) {
        console.error(`[duffel] ${dataIda} HTTP ${res.status}`);
        continue;
      }

      const json = (await res.json()) as {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data?: { offers?: any[] };
      };

      for (const offer of json.data?.offers || []) {
        const slice = offer.slices?.[0];
        const segs = slice?.segments || [];
        if (!segs.length) continue;

        const segmentos: SegmentoVoo[] = segs.map(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (s: any, idx: number) => ({
            origem: s.origin?.iata_code || "",
            destino: s.destination?.iata_code || "",
            partida: s.departing_at || "",
            chegada: s.arriving_at || "",
            companhia: nomeCompanhia(
              s.marketing_carrier?.iata_code || s.operating_carrier?.name || "",
            ),
            numeroVoo: `${s.marketing_carrier?.iata_code || "XX"}${s.marketing_carrier_flight_number || idx + 1}`,
            duracaoMinutos: parseDuracaoIso(s.duration),
          }),
        );

        const amount = Number(offer.total_amount || 0);
        if (!Number.isFinite(amount) || amount <= 0) continue;
        const currency = String(offer.total_currency || "EUR").toUpperCase();
        const moeda = currency === "BRL" ? "BRL" : "EUR";

        const pax = passengers.length || 1;
        ofertas.push({
          id: `duf-${offer.id}`,
          origem: config.origem,
          destino: config.destino,
          dataIda: (segmentos[0]?.partida || dataIda).slice(0, 10),
          dataVolta: null,
          companhiaPrincipal: segmentos[0]?.companhia || "Companhia desconhecida",
          precoTotalEur: amount,
          precoPorPassageiroEur: amount / pax,
          moeda,
          duracaoTotalMinutos:
            parseDuracaoIso(slice?.duration) ||
            segmentos.reduce((a, s) => a + s.duracaoMinutos, 0),
          escalas: Math.max(0, segmentos.length - 1),
          segmentos,
          bagagemIncluida: Boolean(
            offer.passengers?.[0]?.baggages?.some(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (b: any) => b.type === "checked" && (b.quantity || 0) > 0,
            ),
          ),
          malasDespachadasPorPassageiro:
            config.bagagem.malasDespachadasPorPassageiro,
          isSimulated: false,
          capturadoEm: new Date().toISOString(),
          provider: "duffel",
        });
      }
    }

    return aplicarFiltros(
      ofertas.sort((a, b) => a.precoTotalEur - b.precoTotalEur),
      filtros,
    );
  }
}
