import { nomeCompanhia } from "@/lib/flights/airline-names";
import { datasNoPeriodo, parseDuracaoIso } from "@/lib/flights/dates";
import type { FiltrosVoo, OfertaVoo, SegmentoVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import type { FlightProvider } from "./provider";

type AmadeusToken = { access_token: string; expires_at: number };

let tokenCache: AmadeusToken | null = null;

function baseUrl(): string {
  const host = (process.env.AMADEUS_HOSTNAME || "test").toLowerCase();
  return host === "production" || host === "api.amadeus.com"
    ? "https://api.amadeus.com"
    : "https://test.api.amadeus.com";
}

async function obterToken(): Promise<string> {
  const clientId = process.env.AMADEUS_CLIENT_ID?.trim();
  const clientSecret = process.env.AMADEUS_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new Error("Amadeus: defina AMADEUS_CLIENT_ID e AMADEUS_CLIENT_SECRET.");
  }

  if (tokenCache && tokenCache.expires_at > Date.now() + 30_000) {
    return tokenCache.access_token;
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetch(`${baseUrl()}/v1/security/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    throw new Error(`Amadeus auth HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    access_token: string;
    expires_in: number;
  };
  tokenCache = {
    access_token: json.access_token,
    expires_at: Date.now() + (json.expires_in || 1799) * 1000,
  };
  return tokenCache.access_token;
}

function aplicarFiltros(ofertas: OfertaVoo[], filtros?: FiltrosVoo): OfertaVoo[] {
  if (!filtros) return ofertas;
  return ofertas.filter((o) => {
    if (
      filtros.precoMaximoEur != null &&
      o.precoTotalEur > filtros.precoMaximoEur
    ) {
      return false;
    }
    if (
      filtros.escalasMaximas != null &&
      o.escalas > filtros.escalasMaximas
    ) {
      return false;
    }
    if (
      filtros.duracaoMaximaMinutos != null &&
      o.duracaoTotalMinutos > filtros.duracaoMaximaMinutos
    ) {
      return false;
    }
    if (filtros.companhias.length > 0) {
      const ok = filtros.companhias.some(
        (c) =>
          o.companhiaPrincipal.toLowerCase().includes(String(c).toLowerCase()) ||
          String(c).toLowerCase().includes(o.companhiaPrincipal.toLowerCase()),
      );
      if (!ok) return false;
    }
    return true;
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapOffer(raw: any, config: ConfiguracaoBusca): OfertaVoo | null {
  try {
    const itinerary = raw.itineraries?.[0];
    const segmentsRaw = itinerary?.segments || [];
    if (!segmentsRaw.length) return null;

    const segmentos: SegmentoVoo[] = segmentsRaw.map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (s: any, idx: number) => {
        const partida = s.departure?.at || "";
        const chegada = s.arrival?.at || "";
        const dur =
          parseDuracaoIso(s.duration) ||
          Math.max(
            0,
            Math.round(
              (new Date(chegada).getTime() - new Date(partida).getTime()) /
                60_000,
            ),
          );
        return {
          origem: s.departure?.iataCode || "",
          destino: s.arrival?.iataCode || "",
          partida,
          chegada,
          companhia: nomeCompanhia(s.carrierCode || s.operating?.carrierCode || ""),
          numeroVoo: `${s.carrierCode || "XX"}${s.number || idx + 1}`,
          duracaoMinutos: dur,
        };
      },
    );

    const precoTotal = Number(raw.price?.grandTotal || raw.price?.total || 0);
    const pax =
      config.passageiros.adultos + config.passageiros.criancas || 1;
    const dataIda = (segmentos[0]?.partida || "").slice(0, 10);
    const bagagemIncluida = Boolean(
      raw.travelerPricings?.[0]?.fareDetailsBySegment?.some(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (f: any) => (f.includedCheckedBags?.quantity || 0) > 0,
      ),
    );

    return {
      id: `amd-${raw.id || `${config.origem}-${config.destino}-${dataIda}-${segmentos[0]?.numeroVoo}`}`,
      origem: config.origem,
      destino: config.destino,
      dataIda,
      dataVolta: null,
      companhiaPrincipal: segmentos[0]?.companhia || "Companhia desconhecida",
      precoTotalEur: precoTotal,
      precoPorPassageiroEur: precoTotal / pax,
      duracaoTotalMinutos:
        parseDuracaoIso(itinerary?.duration) ||
        segmentos.reduce((a, s) => a + s.duracaoMinutos, 0),
      escalas: Math.max(0, segmentos.length - 1),
      segmentos,
      bagagemIncluida,
      malasDespachadasPorPassageiro:
        config.bagagem.malasDespachadasPorPassageiro,
      isSimulated: false,
      capturadoEm: new Date().toISOString(),
      provider: "amadeus",
    };
  } catch {
    return null;
  }
}

export class AmadeusFlightProvider implements FlightProvider {
  readonly nome = "AmadeusFlightProvider";
  readonly isSimulated = false;

  static isConfigured(): boolean {
    return Boolean(
      process.env.AMADEUS_CLIENT_ID?.trim() &&
        process.env.AMADEUS_CLIENT_SECRET?.trim(),
    );
  }

  async buscarOfertas(
    config: ConfiguracaoBusca,
    filtros?: FiltrosVoo,
  ): Promise<OfertaVoo[]> {
    const token = await obterToken();
    const datas = datasNoPeriodo(config.dataInicio, config.dataFim, 5);
    const adultos = config.passageiros.adultos;
    const criancas = config.passageiros.criancas;
    const ofertas: OfertaVoo[] = [];

    for (const dataIda of datas) {
      const params = new URLSearchParams({
        originLocationCode: config.origem,
        destinationLocationCode: config.destino,
        departureDate: dataIda,
        adults: String(adultos),
        currencyCode: "EUR",
        max: "15",
      });
      if (criancas > 0) params.set("children", String(criancas));

      const res = await fetch(
        `${baseUrl()}/v2/shopping/flight-offers?${params}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (!res.ok) {
        console.error(`[amadeus] search ${dataIda} HTTP ${res.status}`);
        continue;
      }

      const json = (await res.json()) as { data?: unknown[] };
      for (const item of json.data || []) {
        const mapped = mapOffer(item, config);
        if (mapped) ofertas.push(mapped);
      }
    }

    return aplicarFiltros(
      ofertas.sort((a, b) => a.precoTotalEur - b.precoTotalEur),
      filtros,
    );
  }
}
