/**
 * Testes locais da Etapa 1 (sem ligar ao Supabase).
 * Executar: node apps/bff/scripts/test-etapa1-monitoring.mjs
 */

function reaisParaCentavos(reais) {
  return Math.round(reais * 100);
}

function centavosParaReais(centavos) {
  if (!Number.isInteger(centavos)) throw new Error("Centavos devem ser inteiros.");
  return centavos / 100;
}

function buildOpportunityFingerprint(parts) {
  const n = (v) => String(v).trim().toUpperCase();
  return [
    n(parts.origem),
    n(parts.destino),
    parts.dataPartidaIso,
    n(parts.companhia),
    n(parts.numeroVoo),
    n(parts.itinerarioKey),
    n(parts.classeTarifaria),
    String(parts.bagagemExigidaMalas),
    String(parts.bagagemConfirmadaMalas),
    String(parts.bagagemCustoAdicionalCentavos),
  ].join("|");
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

// Centavos
assert(reaisParaCentavos(9000) === 900000, "R$ 9.000 → 900000 centavos");
assert(reaisParaCentavos(9.99) === 999, "R$ 9,99 → 999");
assert(centavosParaReais(900000) === 9000, "900000 → 9000");

let threw = false;
try {
  centavosParaReais(10.5);
} catch {
  threw = true;
}
assert(threw, "centavos não-inteiros devem falhar");

// Fingerprint estável e único por componentes
const base = {
  origem: "lis",
  destino: "gig",
  dataPartidaIso: "2027-02-10T11:30:00.000Z",
  companhia: "TAP Air Portugal",
  numeroVoo: "TP123",
  itinerarioKey: "LIS-GIG",
  classeTarifaria: "economy",
  bagagemExigidaMalas: 6,
  bagagemConfirmadaMalas: 6,
  bagagemCustoAdicionalCentavos: 0,
};

const a = buildOpportunityFingerprint(base);
const b = buildOpportunityFingerprint({ ...base, origem: "LIS" });
assert(a === b, "fingerprint normaliza origem");

const c = buildOpportunityFingerprint({
  ...base,
  bagagemConfirmadaMalas: 4,
});
assert(a !== c, "bagagem confirmada diferente → fingerprint diferente");

const d = buildOpportunityFingerprint({
  ...base,
  bagagemCustoAdicionalCentavos: 15000,
});
assert(a !== d, "custo bagagem diferente → fingerprint diferente");

console.log("OK — Etapa 1 testes locais passaram.");
console.log("  limiar default: R$ 9.000,00 =", reaisParaCentavos(9000), "centavos");
console.log("  fingerprint exemplo:", a);
