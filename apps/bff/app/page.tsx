export default function PaginaBff() {
  return (
    <main style={{ fontFamily: "system-ui", padding: "2rem", maxWidth: 720 }}>
      <h1>Lumi Flights BFF</h1>
      <p>
        Backend for Frontend em Next.js. A interface web está na app Flutter (
        <code>apps/web</code>).
      </p>
      <p>
        <strong>Dados simulados</strong> — nenhuma tarifa real é consultada.
      </p>
      <ul>
        <li>
          <a href="/api/health">/api/health</a>
        </li>
        <li>
          <a href="/api/configuracao">/api/configuracao</a>
        </li>
        <li>
          <a href="/api/voos">/api/voos</a>
        </li>
        <li>
          <a href="/api/historico">/api/historico</a>
        </li>
        <li>
          <a href="/api/oportunidades">/api/oportunidades</a>
        </li>
        <li>
          <a href="/api/supabase/status">/api/supabase/status</a>
        </li>
      </ul>
    </main>
  );
}
