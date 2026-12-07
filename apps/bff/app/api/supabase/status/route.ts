import { jsonOk, optionsOk } from "@/lib/api/cors";
import { verificarLigacaoSupabase } from "@/services/supabase/status";

export function OPTIONS() {
  return optionsOk();
}

export async function GET() {
  const status = await verificarLigacaoSupabase();
  return jsonOk(status);
}
