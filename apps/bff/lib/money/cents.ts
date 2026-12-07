/**
 * Helpers de dinheiro em centavos inteiros (Etapa 1).
 * Evitar floating point em limiares e comparações.
 */

export function reaisParaCentavos(reais: number): number {
  if (!Number.isFinite(reais)) {
    throw new Error("Valor em reais inválido.");
  }
  return Math.round(reais * 100);
}

export function centavosParaReais(centavos: number): number {
  if (!Number.isInteger(centavos)) {
    throw new Error("Centavos devem ser inteiros.");
  }
  return centavos / 100;
}

export function formatarBrlDeCentavos(centavos: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(centavosParaReais(centavos));
}

/** Ex.: 900000 → válido; 9000.5 → inválido */
export function assertCentavos(centavos: number): asserts centavos is number {
  if (!Number.isInteger(centavos) || centavos < 0) {
    throw new Error(`Centavos inválidos: ${centavos}`);
  }
}
