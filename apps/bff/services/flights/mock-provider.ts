import type {
  CompanhiaAerea,
  FiltrosVoo,
  OfertaVoo,
  SegmentoVoo,
} from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import type { FlightProvider } from "./provider";

const COMPANHIAS: CompanhiaAerea[] = [
  "TAP Air Portugal",
  "LATAM",
  "Azul",
  "Iberia",
  "Air France",
  "Lufthansa",
];

/** Dados fictícios — não representam tarifas reais. */
const BASE_MOCK: Array<{
  companhia: CompanhiaAerea;
  precoBase: number;
  escalas: number;
  duracao: number;
  hub?: string;
  /** Ofertas “deal” entram abaixo do limiar R$ 12k (com EUR→BRL ≈ 6). */
  deal?: boolean;
}> = [
  // ~€580–620/pax × 3 ≈ €1.740–1.860 → ~R$ 10.4k–11.2k (alerta WhatsApp < R$ 12k)
  {
    companhia: "TAP Air Portugal",
    precoBase: 580,
    escalas: 0,
    duracao: 610,
    deal: true,
  },
  {
    companhia: "Iberia",
    precoBase: 620,
    escalas: 1,
    duracao: 720,
    hub: "MAD",
    deal: true,
  },
  // ~€740/pax × 3 ≈ €2.220 → ~R$ 13.3k (no site até R$ 15k, sem WhatsApp)
  {
    companhia: "LATAM",
    precoBase: 740,
    escalas: 1,
    duracao: 760,
    hub: "GRU",
    deal: true,
  },
  { companhia: "TAP Air Portugal", precoBase: 1650, escalas: 0, duracao: 620 },
  { companhia: "LATAM", precoBase: 1780, escalas: 1, duracao: 780, hub: "GRU" },
  { companhia: "Azul", precoBase: 1920, escalas: 1, duracao: 820, hub: "VCP" },
  { companhia: "Iberia", precoBase: 1710, escalas: 1, duracao: 740, hub: "MAD" },
  {
    companhia: "Air France",
    precoBase: 1890,
    escalas: 1,
    duracao: 760,
    hub: "CDG",
  },
  {
    companhia: "Lufthansa",
    precoBase: 2050,
    escalas: 1,
    duracao: 800,
    hub: "FRA",
  },
  { companhia: "TAP Air Portugal", precoBase: 1520, escalas: 0, duracao: 635 },
  { companhia: "LATAM", precoBase: 2100, escalas: 2, duracao: 960, hub: "GRU" },
];

function hashSeed(texto: string): number {
  let h = 0;
  for (let i = 0; i < texto.length; i += 1) {
    h = (h * 31 + texto.charCodeAt(i)) >>> 0;
  }
  return h;
}

function datasNoPeriodo(inicio: string, fim: string, quantidade: number): string[] {
  const inicioMs = new Date(inicio).getTime();
  const fimMs = new Date(fim).getTime();
  const datas: string[] = [];
  for (let i = 0; i < quantidade; i += 1) {
    const t = inicioMs + ((fimMs - inicioMs) * (i + 1)) / (quantidade + 1);
    datas.push(new Date(t).toISOString().slice(0, 10));
  }
  return datas;
}

function criarSegmentos(
  origem: string,
  destino: string,
  dataIda: string,
  companhia: CompanhiaAerea,
  escalas: number,
  duracao: number,
  hub?: string,
): SegmentoVoo[] {
  if (escalas === 0 || !hub) {
    return [
      {
        origem,
        destino,
        partida: `${dataIda}T11:30:00`,
        chegada: `${dataIda}T18:10:00`,
        companhia,
        numeroVoo: `SIM${100 + hashSeed(companhia) % 800}`,
        duracaoMinutos: duracao,
      },
    ];
  }

  const meio = Math.floor(duracao / 2);
  return [
    {
      origem,
      destino: hub,
      partida: `${dataIda}T08:15:00`,
      chegada: `${dataIda}T12:00:00`,
      companhia,
      numeroVoo: `SIM${200 + hashSeed(hub) % 700}`,
      duracaoMinutos: meio,
    },
    {
      origem: hub,
      destino,
      partida: `${dataIda}T14:30:00`,
      chegada: `${dataIda}T20:45:00`,
      companhia,
      numeroVoo: `SIM${300 + hashSeed(destino) % 600}`,
      duracaoMinutos: duracao - meio,
    },
  ];
}

function aplicarFiltros(ofertas: OfertaVoo[], filtros?: FiltrosVoo): OfertaVoo[] {
  if (!filtros) return ofertas;

  return ofertas.filter((o) => {
    if (
      filtros.precoMaximoEur !== null &&
      o.precoTotalEur > filtros.precoMaximoEur
    ) {
      return false;
    }
    if (
      filtros.companhias.length > 0 &&
      !filtros.companhias.includes(o.companhiaPrincipal)
    ) {
      return false;
    }
    if (
      filtros.duracaoMaximaMinutos !== null &&
      o.duracaoTotalMinutos > filtros.duracaoMaximaMinutos
    ) {
      return false;
    }
    if (
      filtros.escalasMaximas !== null &&
      o.escalas > filtros.escalasMaximas
    ) {
      return false;
    }
    return true;
  });
}

export class MockFlightProvider implements FlightProvider {
  readonly nome = "MockFlightProvider";
  readonly isSimulated = true;

  async buscarOfertas(
    config: ConfiguracaoBusca,
    filtros?: FiltrosVoo,
  ): Promise<OfertaVoo[]> {
    const seed = hashSeed(
      `${config.origem}-${config.destino}-${config.dataInicio}-${config.dataFim}`,
    );
    const datas = datasNoPeriodo(config.dataInicio, config.dataFim, 6);
    const totalPassageiros =
      config.passageiros.adultos + config.passageiros.criancas;

    const ofertas: OfertaVoo[] = BASE_MOCK.map((base, index) => {
      const dataIda = datas[index % datas.length];
      const variacao = base.deal
        ? ((seed + index * 17) % 40) - 20
        : ((seed + index * 17) % 250) - 100;
      const piso = base.deal ? 500 : 900;
      const precoPorPassageiro = Math.max(piso, base.precoBase + variacao);
      const precoTotal = precoPorPassageiro * totalPassageiros;
      const ajusteOrigem = config.origem === "OPO" ? 80 : 0;
      const ajusteDestino = config.destino === "SDU" ? 120 : 0;

      return {
        id: `sim-${config.origem}-${config.destino}-${index + 1}`,
        origem: config.origem,
        destino: config.destino,
        dataIda,
        dataVolta: null,
        companhiaPrincipal: base.companhia,
        precoTotalEur: precoTotal + ajusteOrigem + ajusteDestino,
        precoPorPassageiroEur: precoPorPassageiro + Math.round(ajusteOrigem / totalPassageiros),
        duracaoTotalMinutos: base.duracao + (config.origem === "OPO" ? 40 : 0),
        escalas: base.escalas,
        segmentos: criarSegmentos(
          config.origem,
          config.destino,
          dataIda,
          base.companhia,
          base.escalas,
          base.duracao,
          base.hub,
        ),
        bagagemIncluida: true,
        malasDespachadasPorPassageiro:
          config.bagagem.malasDespachadasPorPassageiro,
        isSimulated: true,
        provider: "mock",
        // Timestamp fixo: dados fictícios estáveis para prerender do Next.js.
        capturadoEm: "2026-12-04T12:00:00.000Z",
      };
    });

    // Garante que companhias conhecidas aparecem na lista de filtros.
    void COMPANHIAS;

    return aplicarFiltros(
      ofertas.sort((a, b) => a.precoTotalEur - b.precoTotalEur),
      filtros,
    );
  }
}
