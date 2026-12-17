/**
 * Store em memória para oportunidades e idempotência de alertas.
 * (Persistência Supabase entra quando a migration estiver aplicada.)
 */

export interface OportunidadeAlertavel {
  id: string;
  fingerprint: string;
  origem: string;
  destino: string;
  dataIda: string;
  companhia: string;
  numeroVoo: string;
  escalas: number;
  duracaoMinutos: number;
  precoEurCentavos: number;
  precoBrlCentavos: number;
  bagagemExigidaMalas: number;
  bagagemConfirmadaMalas: number;
  bagagemCustoAdicionalCentavos: number;
  disponibilidadeConfirmada: boolean;
  isSimulated: boolean;
  /** Deep link Lumi (detalhe no nosso site). */
  link: string;
  /** URL para abrir a oferta e comprar (companhia / Google Flights). */
  linkCompra: string;
  /** Kayak / Decolar / Booking para comparar. */
  linksCompraExtra?: Array<{ label: string; url: string }>;
  /** Rótulo da origem da oferta (ex.: TAP · via Google Flights). */
  fonteLabel: string;
  /** Site da companhia. */
  companhiaUrl: string;
  detectadaEm: string;
}

const oportunidades = new Map<string, OportunidadeAlertavel>();
const fingerprintsNotificados = new Set<string>();

export function guardarOportunidade(op: OportunidadeAlertavel): void {
  oportunidades.set(op.id, op);
}

export function obterOportunidade(id: string): OportunidadeAlertavel | null {
  return oportunidades.get(id) ?? null;
}

export function removerOportunidadeMemoria(id: string): boolean {
  return oportunidades.delete(id);
}

export function listarOportunidadesGuardadas(): OportunidadeAlertavel[] {
  return [...oportunidades.values()].sort(
    (a, b) => a.precoBrlCentavos - b.precoBrlCentavos,
  );
}

export function jaNotificado(fingerprint: string): boolean {
  return fingerprintsNotificados.has(fingerprint);
}

export function marcarNotificado(fingerprint: string): void {
  fingerprintsNotificados.add(fingerprint);
}
