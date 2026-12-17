/**
 * Links de compra / comparação.
 * Abrimos Google Flights, Kayak e Decolar com a mesma rota/data
 * e o mesmo número de passageiros do grupo (não 1 pax).
 */

import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";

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
  adultos: number,
  criancas: number,
): string {
  const pax =
    criancas > 0
      ? `${adultos} adultos e ${criancas} criança${criancas > 1 ? "s" : ""}`
      : `${adultos} adultos`;
  const q = `Voos de ${origem} para ${destino} em ${dataIda} para ${pax}`;
  return `https://www.google.com/travel/flights?hl=pt-BR&curr=BRL&q=${encodeURIComponent(q)}`;
}

/** Kayak BR — busca one-way com adultos (+ crianças no query quando possível). */
function kayakUrl(
  origem: string,
  destino: string,
  dataIda: string,
  adultos: number,
  criancas: number,
): string {
  const pax = adultos + criancas;
  // adults=N; crianças: Kayak usa /children na UI — query approx via passengers
  return `https://www.kayak.com.br/flights/${origem}-${destino}/${dataIda}/${pax}adults?sort=bestflight_a`;
}

/**
 * Decolar one-way:
 * .../origem/destino/data/adultos/criancas/infantes/...
 */
function decolarUrl(
  origem: string,
  destino: string,
  dataIda: string,
  adultos: number,
  criancas: number,
): string {
  return `https://www.decolar.com/shop/flights/results/oneway/${origem}/${destino}/${dataIda}/${adultos}/${criancas}/0/NA/NA/NA/NA?from=SB`;
}

function bookingFlightsUrl(
  origem: string,
  destino: string,
  dataIda: string,
  adultos: number,
  criancas: number,
): string {
  const params = new URLSearchParams({
    type: "ONEWAY",
    adults: String(adultos),
    children: String(criancas),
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
  criancas?: number;
}): LinkCompraOferta {
  const site = SITES_COMPANHIA[params.companhia];
  const adultos =
    params.adultos ?? CONFIGURACAO_PADRAO.passageiros.adultos;
  const criancas =
    params.criancas ?? CONFIGURACAO_PADRAO.passageiros.criancas;
  const totalPax = adultos + criancas;
  const malasPorPax = CONFIGURACAO_PADRAO.bagagem.malasDespachadasPorPassageiro;
  const fonteLabel = site
    ? `${site.label} · ${totalPax} pax · confirme ${malasPorPax} malas/pax no site`
    : `Comparar · ${totalPax} pax · confirme ${malasPorPax} malas/pax no site`;
  const companhiaUrl = site?.home ?? "https://www.google.com/travel/flights";

  return {
    url: googleFlightsUrl(
      params.origem,
      params.destino,
      params.dataIda,
      adultos,
      criancas,
    ),
    fonteLabel,
    companhiaUrl,
    alternativas: [
      {
        label: "Kayak",
        url: kayakUrl(
          params.origem,
          params.destino,
          params.dataIda,
          adultos,
          criancas,
        ),
      },
      {
        label: "Decolar",
        url: decolarUrl(
          params.origem,
          params.destino,
          params.dataIda,
          adultos,
          criancas,
        ),
      },
      {
        label: "Booking Flights",
        url: bookingFlightsUrl(
          params.origem,
          params.destino,
          params.dataIda,
          adultos,
          criancas,
        ),
      },
    ],
  };
}
