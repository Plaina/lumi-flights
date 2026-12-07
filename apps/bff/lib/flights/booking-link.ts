/**
 * Links de compra / origem da oferta.
 * Nesta fase os dados são simulados — o URL abre uma busca real
 * na companhia ou no Google Flights para o utilizador confirmar e comprar.
 */

const SITES_COMPANHIA: Record<string, { label: string; home: string }> = {
  "TAP Air Portugal": {
    label: "TAP Air Portugal",
    home: "https://www.flytap.com/pt-pt/",
  },
  LATAM: {
    label: "LATAM",
    home: "https://www.latamairlines.com/",
  },
  Azul: {
    label: "Azul",
    home: "https://www.voeazul.com.br/",
  },
  Iberia: {
    label: "Iberia",
    home: "https://www.iberia.com/",
  },
  "Air France": {
    label: "Air France",
    home: "https://wwws.airfrance.pt/",
  },
  Lufthansa: {
    label: "Lufthansa",
    home: "https://www.lufthansa.com/",
  },
};

export interface LinkCompraOferta {
  /** URL principal para abrir e tentar comprar. */
  url: string;
  /** De onde vem / onde comprar (rótulo humano). */
  fonteLabel: string;
  /** Site da companhia (home). */
  companhiaUrl: string;
}

/** Google Flights com origem, destino e data — fácil de confirmar preço. */
function googleFlightsUrl(
  origem: string,
  destino: string,
  dataIda: string,
): string {
  const q = `Flights to ${destino} from ${origem} on ${dataIda}`;
  return `https://www.google.com/travel/flights?hl=pt-BR&curr=BRL&q=${encodeURIComponent(q)}`;
}

export function montarLinkCompra(params: {
  companhia: string;
  origem: string;
  destino: string;
  dataIda: string;
}): LinkCompraOferta {
  const site = SITES_COMPANHIA[params.companhia];
  const fonteLabel = site
    ? `${site.label} · via Google Flights`
    : "Google Flights";
  const companhiaUrl = site?.home ?? "https://www.google.com/travel/flights";

  return {
    url: googleFlightsUrl(params.origem, params.destino, params.dataIda),
    fonteLabel,
    companhiaUrl,
  };
}
