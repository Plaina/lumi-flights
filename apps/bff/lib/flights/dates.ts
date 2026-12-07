/** Lista datas YYYY-MM-DD inclusivas entre início e fim (máx. `limite`). */
export function datasNoPeriodo(
  inicio: string,
  fim: string,
  limite = 8,
): string[] {
  const inicioMs = new Date(`${inicio}T12:00:00.000Z`).getTime();
  const fimMs = new Date(`${fim}T12:00:00.000Z`).getTime();
  if (!Number.isFinite(inicioMs) || !Number.isFinite(fimMs) || fimMs < inicioMs) {
    return [inicio];
  }

  const dias = Math.floor((fimMs - inicioMs) / 86_400_000) + 1;
  const passo = Math.max(1, Math.floor(dias / limite));
  const out: string[] = [];

  for (let i = 0; i < dias && out.length < limite; i += passo) {
    const d = new Date(inicioMs + i * 86_400_000);
    out.push(d.toISOString().slice(0, 10));
  }

  const ultimo = fim.slice(0, 10);
  if (!out.includes(ultimo)) out.push(ultimo);
  return out;
}

export function parseDuracaoIso(iso: string | undefined): number {
  if (!iso) return 0;
  // PT10H30M / PT6H
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/i);
  if (!m) return 0;
  return Number(m[1] || 0) * 60 + Number(m[2] || 0);
}
