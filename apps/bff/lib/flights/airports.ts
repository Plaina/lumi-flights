/** Aeroportos suportados na UI (qualquer IATA de 3 letras é aceite na API). */
export const AEROPORTOS = [
  { codigo: "GRU", rotulo: "São Paulo – Guarulhos (GRU)" },
  { codigo: "CGH", rotulo: "São Paulo – Congonhas (CGH)" },
  { codigo: "GIG", rotulo: "Rio – Galeão (GIG)" },
  { codigo: "SDU", rotulo: "Rio – Santos Dumont (SDU)" },
  { codigo: "BSB", rotulo: "Brasília (BSB)" },
  { codigo: "CNF", rotulo: "Belo Horizonte – Confins (CNF)" },
  { codigo: "SSA", rotulo: "Salvador (SSA)" },
  { codigo: "REC", rotulo: "Recife (REC)" },
  { codigo: "FOR", rotulo: "Fortaleza (FOR)" },
  { codigo: "POA", rotulo: "Porto Alegre (POA)" },
  { codigo: "CWB", rotulo: "Curitiba (CWB)" },
  { codigo: "LIS", rotulo: "Lisboa (LIS)" },
  { codigo: "OPO", rotulo: "Porto (OPO)" },
] as const;

export type CodigoAeroporto = (typeof AEROPORTOS)[number]["codigo"] | (string & {});

export const ROTULOS_AEROPORTO: Record<string, string> = Object.fromEntries(
  AEROPORTOS.map((a) => [a.codigo, a.rotulo]),
);

export function isCodigoIata(valor: string | null | undefined): valor is string {
  return Boolean(valor && /^[A-Za-z]{3}$/.test(valor.trim()));
}
