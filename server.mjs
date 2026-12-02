import { createServer } from "node:http";
import pg from "pg";
const databaseUrl = process.env.DATABASE_URL;
const pool = databaseUrl ? new pg.Pool({ connectionString: databaseUrl, max: 2, connectionTimeoutMillis: 3000, query_timeout: 3000 }) : null;
createServer(async (request, response) => {
  const send = (status, data) => {
    response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
    response.end(JSON.stringify(data));
  };
  if (request.method !== "GET") return send(405, { status: "method_not_allowed" });
  if (request.url === "/" || request.url === "/healthz") return send(200, { status: "ok", fixture: "neo-gcc-e2e" });
  if (request.url !== "/readyz") return send(404, { status: "not_found" });
  if (!pool) return send(503, { status: "unavailable", database: "unconfigured" });
  try {
    const result = await pool.query("SELECT 1 AS ok");
    if (result.rows[0]?.ok !== 1) return send(503, { status: "unavailable", database: "postgres" });
    return send(200, { status: "ready", database: "postgres" });
  } catch {
    return send(503, { status: "unavailable", database: "postgres" });
  }
}).listen(Number(process.env.PORT || 8080), "0.0.0.0");
