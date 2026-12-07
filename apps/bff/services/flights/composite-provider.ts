import type { FiltrosVoo, OfertaVoo } from "@/types/flight";
import type { ConfiguracaoBusca } from "@/types/search-config";
import type { FlightProvider } from "./provider";

/**
 * Agrega vários provedores em paralelo e deduplica por rota/voo/preço.
 */
export class CompositeFlightProvider implements FlightProvider {
  readonly nome = "CompositeFlightProvider";
  readonly isSimulated: boolean;

  constructor(private readonly providers: FlightProvider[]) {
    this.isSimulated = providers.every((p) => p.isSimulated);
  }

  async buscarOfertas(
    config: ConfiguracaoBusca,
    filtros?: FiltrosVoo,
  ): Promise<OfertaVoo[]> {
    const resultados = await Promise.allSettled(
      this.providers.map(async (p) => {
        try {
          return await p.buscarOfertas(config, filtros);
        } catch (err) {
          console.error(
            `[flights] ${p.nome} falhou:`,
            err instanceof Error ? err.message : err,
          );
          return [] as OfertaVoo[];
        }
      }),
    );

    const todas: OfertaVoo[] = [];
    for (const r of resultados) {
      if (r.status === "fulfilled") todas.push(...r.value);
    }

    return deduplicar(todas).sort((a, b) => a.precoTotalEur - b.precoTotalEur);
  }
}

function chaveDedup(o: OfertaVoo): string {
  const voos = o.segmentos.map((s) => s.numeroVoo).join(">");
  return [
    o.origem,
    o.destino,
    o.dataIda,
    voos,
    Math.round(o.precoTotalEur * 100),
  ].join("|");
}

function deduplicar(ofertas: OfertaVoo[]): OfertaVoo[] {
  const map = new Map<string, OfertaVoo>();
  for (const o of ofertas) {
    const k = chaveDedup(o);
    const atual = map.get(k);
    if (!atual || o.precoTotalEur < atual.precoTotalEur) {
      map.set(k, o);
    }
  }
  return [...map.values()];
}
