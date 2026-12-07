import type { OpportunityFingerprintParts } from "@/types/monitoring";

/**
 * Constrói a string canónica do fingerprint (unicidade / idempotência).
 * A BD impõe UNIQUE(fingerprint); esta função define o formato estável.
 */
export function buildOpportunityFingerprint(
  parts: OpportunityFingerprintParts,
): string {
  const normalizar = (v: string) => v.trim().toUpperCase();

  return [
    normalizar(parts.origem),
    normalizar(parts.destino),
    parts.dataPartidaIso,
    normalizar(parts.companhia),
    normalizar(parts.numeroVoo),
    normalizar(parts.itinerarioKey),
    normalizar(parts.classeTarifaria),
    String(parts.bagagemExigidaMalas),
    String(parts.bagagemConfirmadaMalas),
    String(parts.bagagemCustoAdicionalCentavos),
  ].join("|");
}
