import { CONFIGURACAO_PADRAO } from "@/lib/config/defaults";
import { jsonOk, optionsOk } from "@/lib/api/cors";

export function OPTIONS() {
  return optionsOk();
}

export function GET() {
  return jsonOk({
    configuracao: CONFIGURACAO_PADRAO,
    isSimulated: true,
  });
}
