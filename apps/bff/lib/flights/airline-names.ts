/** Mapeia códigos IATA comuns → nome legível. */
const IATA_PARA_NOME: Record<string, string> = {
  TP: "TAP Air Portugal",
  LA: "LATAM",
  JJ: "LATAM",
  AD: "Azul",
  IB: "Iberia",
  AF: "Air France",
  LH: "Lufthansa",
  UX: "Air Europa",
  EK: "Emirates",
  QR: "Qatar Airways",
  TK: "Turkish Airlines",
  BA: "British Airways",
  KL: "KLM",
  DL: "Delta Air Lines",
  AA: "American Airlines",
  UA: "United Airlines",
  AC: "Air Canada",
  G3: "GOL",
};

export function nomeCompanhia(codigoOuNome: string): string {
  const raw = (codigoOuNome || "").trim();
  if (!raw) return "Companhia desconhecida";
  const upper = raw.toUpperCase();
  return IATA_PARA_NOME[upper] ?? raw;
}
