import { jsonOk, optionsOk } from "@/lib/api/cors";

export function OPTIONS() {
  return optionsOk();
}

export function GET() {
  return jsonOk({
    servico: "lumi-flights-bff",
    estado: "ok",
    dadosSimulados: true,
    mensagem:
      "BFF Lumi Flights ativo. Preços e voos são fictícios nesta fase.",
  });
}
