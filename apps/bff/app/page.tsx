export default function PaginaBff() {
  return (
    <main style={{ fontFamily: "system-ui", padding: "2rem", maxWidth: 720 }}>
      <h1>Lumi Flights BFF</h1>
      <p>
        Backend for Frontend em Next.js. A interface web está na app Flutter (
        <code>apps/web</code>).
      </p>
      <p>
        Estado das APIs de voos: abre{" "}
        <a href="/api/health">/api/health</a> ou{" "}
        <a href="/api/flights/providers">/api/flights/providers</a>.
      </p>
      <ul>
        <li>
          <a href="/api/health">/api/health</a>
        </li>
        <li>
          <a href="/api/flights/providers">/api/flights/providers</a>
        </li>
        <li>
          <a href="/api/configuracao">/api/configuracao</a>
        </li>
        <li>
          <a href="/api/voos">/api/voos</a>
        </li>
        <li>
          <a href="/api/monitor/run">/api/monitor/run</a>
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
