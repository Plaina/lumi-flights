/**
 * Links de compra / comparação.
 * Abrimos Google Flights, Kayak e Decolar com a mesma rota/data
 * para o utilizador confirmar preço e comprar manualmente.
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
  GOL: {
    label: "GOL",
    home: "https://www.voegol.com.br/",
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

export interface LinkCompraAlternativo {
  label: string;
  url: string;
}

export interface LinkCompraOferta {
  /** URL principal (Google Flights). */
  url: string;
  /** De onde vem / onde comprar (rótulo humano). */
  fonteLabel: string;
  /** Site da companhia (home). */
  companhiaUrl: string;
  /** Kayak, Decolar, etc. */
  alternativas: LinkCompraAlternativo[];
}

function googleFlightsUrl(
  origem: string,
  destino: string,
  dataIda: string,
): string {
  const q = `Flights to ${destino} from ${origem} on ${dataIda}`;
  return `https://www.google.com/travel/flights?hl=pt-BR&curr=BRL&q=${encodeURIComponent(q)}`;
}

/** Kayak BR — busca one-way pré-preenchida. */
function kayakUrl(origem: string, destino: string, dataIda: string): string {
  return `https://www.kayak.com.br/flights/${origem}-${destino}/${dataIda}?sort=bestflight_a&fs=bfc=-1`;
}

/** Decolar — resultados one-way (1 adulto na URL; o user ajusta pax no site). */
function decolarUrl(
  origem: string,
  destino: string,
  dataIda: string,
  adultos = 1,
): string {
  return `https://www.decolar.com/shop/flights/results/oneway/${origem}/${destino}/${dataIda}/${adultos}/0/0/NA/NA/NA/NA?from=SB`;
}

/** Booking.com flights landing (afiliado genérico; user completa a busca). */
function bookingFlightsUrl(
  origem: string,
  destino: string,
  dataIda: string,
): string {
  const params = new URLSearchParams({
    type: "ONEWAY",
    adults: "1",
    from: origem,
    to: destino,
    depart: dataIda,
  });
  return `https://www.booking.com/flights/index.html?${params.toString()}`;
}

export function montarLinkCompra(params: {
  companhia: string;
  origem: string;
  destino: string;
  dataIda: string;
  adultos?: number;
}): LinkCompraOferta {
  const site = SITES_COMPANHIA[params.companhia];
  const adultos = params.adultos ?? 1;
  const fonteLabel = site
    ? `${site.label} · comparar em Google / Kayak / Decolar`
    : "Comparar em Google Flights · Kayak · Decolar";
  const companhiaUrl = site?.home ?? "https://www.google.com/travel/flights";

  return {
    url: googleFlightsUrl(params.origem, params.destino, params.dataIda),
    fonteLabel,
    companhiaUrl,
    alternativas: [
      {
        label: "Kayak",
        url: kayakUrl(params.origem, params.destino, params.dataIda),
      },
      {
        label: "Decolar",
        url: decolarUrl(
          params.origem,
          params.destino,
          params.dataIda,
          adultos,
        ),
      },
      {
        label: "Booking Flights",
        url: bookingFlightsUrl(params.origem, params.destino, params.dataIda),
      },
    ],
  };
}
