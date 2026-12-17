import { nomeCompanhia } from "@/lib/flights/airline-names";
import { datasNoPeriodo } from "@/lib/flights/dates";
import type { FiltrosVoo, OfertaVoo, SegmentoVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import type { FlightProvider } from "./provider";

/**
 * Google Flights via SerpAPI (https://serpapi.com/google-flights-api).
 * Free tier limitado — ideal para monitorização.
 */
function apiKey(): string | null {
  return process.env.SERPAPI_API_KEY?.trim() || null;
}

function toIsoLocal(time: string | undefined): string {
  if (!time) return new Date().toISOString();
  // "2026-03-03 10:10" → ISO aproximado (sem TZ)
  if (time.includes("T")) return time;
  return `${time.replace(" ", "T")}:00`;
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

export class SerpApiGoogleFlightsProvider implements FlightProvider {
  readonly nome = "SerpApiGoogleFlightsProvider";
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
    const adultos = config.passageiros.adultos;
    const criancas = config.passageiros.criancas;
    const pax = adultos + criancas || 1;
    const ofertas: OfertaVoo[] = [];

    for (const dataIda of datas) {
      const params = new URLSearchParams({
        engine: "google_flights",
        departure_id: config.origem,
        arrival_id: config.destino,
        outbound_date: dataIda,
        type: "2", // one-way
        currency: "BRL",
        hl: "pt-br",
        gl: "br",
        adults: String(adultos),
        api_key: key,
      });
      if (criancas > 0) params.set("children", String(criancas));

      const res = await fetch(`https://serpapi.com/search.json?${params}`);
      if (!res.ok) {
        console.error(`[serpapi/google_flights] ${dataIda} HTTP ${res.status}`);
        continue;
      }

      const json = (await res.json()) as {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        best_flights?: any[];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        other_flights?: any[];
        error?: string;
      };

      if (json.error) {
        console.error(`[serpapi/google_flights] ${dataIda}: ${json.error}`);
        continue;
      }

      const rows = [...(json.best_flights || []), ...(json.other_flights || [])];

      for (const row of rows) {
        const flights = row.flights || [];
        if (!flights.length || row.price == null) continue;

        const segmentos: SegmentoVoo[] = flights.map(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (f: any, idx: number) => ({
            origem: f.departure_airport?.id || "",
            destino: f.arrival_airport?.id || "",
            partida: toIsoLocal(f.departure_airport?.time),
            chegada: toIsoLocal(f.arrival_airport?.time),
            companhia: nomeCompanhia(f.airline || ""),
            numeroVoo: String(f.flight_number || `GF${idx + 1}`).replace(/\s+/g, ""),
            duracaoMinutos: Number(f.duration || 0),
          }),
        );

        // SerpAPI/Google Flights: `price` = total de todos os passageiros pedidos.
        const price = Number(row.price);
        const extensions = (row.extensions || []).map((e: unknown) =>
          String(e).toLowerCase(),
        );
        const bagagemPaga = extensions.some(
          (e: string) =>
            e.includes("checked baggage for a fee") ||
            e.includes("bagagem despachada mediante") ||
            e.includes("bagagem paga"),
        );
        const bagagemGratis = extensions.some(
          (e: string) =>
            e.includes("checked baggage included") ||
            e.includes("free checked baggage") ||
            e.includes("bagagem despachada inclu"),
        );
        // Só marcamos incluída se a API disser explicitamente; senão = a confirmar no site.
        const bagagemIncluida = bagagemGratis && !bagagemPaga;

        ofertas.push({
          id: `gfl-${config.origem}-${config.destino}-${dataIda}-${segmentos.map((s) => s.numeroVoo).join("-")}-${Math.round(price * 100)}`,
          origem: config.origem,
          destino: config.destino,
          dataIda,
          dataVolta: null,
          companhiaPrincipal: segmentos[0]?.companhia || "Companhia desconhecida",
          precoTotalEur: price,
          precoPorPassageiroEur: price / pax,
          moeda: "BRL",
          duracaoTotalMinutos:
            Number(row.total_duration || 0) ||
            segmentos.reduce((a, s) => a + s.duracaoMinutos, 0),
          escalas: Math.max(0, segmentos.length - 1),
          segmentos,
          bagagemIncluida,
          malasDespachadasPorPassageiro:
            config.bagagem.malasDespachadasPorPassageiro,
          isSimulated: false,
          capturadoEm: new Date().toISOString(),
          provider: "google_flights_serpapi",
        });
      }
    }

    return aplicarFiltros(
      ofertas.sort((a, b) => a.precoTotalEur - b.precoTotalEur),
      filtros,
    );
  }
}
