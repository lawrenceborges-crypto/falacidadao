const assert = require("assert");
const fs = require("fs");
const path = require("path");

process.env.DATABASE_URL = process.env.DATABASE_URL || "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao";

const { createServer, closeDatabase } = require("../apps/api/src/server");
const { Pool } = require("../apps/api/node_modules/pg");

async function request(baseUrl, pathname, options = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  return { response, body };
}

async function login(baseUrl, email) {
  const result = await request(baseUrl, "/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password: "1234" })
  });
  assert.equal(result.response.status, 200, `login failed for ${email}`);
  return result.body.token;
}

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const schemaPath = path.resolve(__dirname, "..", "apps", "api", "sql", "001_api_schema.sql");
  await pool.query(fs.readFileSync(schemaPath, "utf8"));

  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const suffix = Date.now();

  try {
    const citizenToken = await login(baseUrl, "cidadao@exemplo.com");

    let result = await request(baseUrl, "/reports", {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenToken}` },
      body: JSON.stringify({
        category: "Iluminacao publica",
        neighborhood: "Centro",
        description: `Poste apagado teste ${suffix}`,
        identityType: "identified"
      })
    });
    assert.equal(result.response.status, 201);
    assert.match(result.body.protocol, /^#FC-\d{4}-\d{6}$/);
    assert.equal(result.body.status, "Aguardando resposta");
    const report = result.body;

    result = await request(baseUrl, "/reports/my", {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.some((item) => item.id === report.id));

    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}`, {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.id, report.id);

    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}/messages`, {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.length, 1);
    assert.equal(result.body[0].authorRole, "citizen");

    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenToken}` },
      body: JSON.stringify({ message: "Complemento enviado pelo cidadao." })
    });
    assert.equal(result.response.status, 201);
    assert.equal(result.body.authorRole, "citizen");

    const adminToken = await login(baseUrl, "admin@jornaldeuberaba.com.br");

    result = await request(baseUrl, "/admin/reports", {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.some((item) => item.id === report.id));

    result = await request(baseUrl, `/admin/reports/${encodeURIComponent(report.protocol)}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        status: "Em apuracao",
        answer: "Denuncia recebida e encaminhada para apuracao."
      })
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.status, "Em apuracao");

    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}/messages`, {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.some((message) => message.authorRole === "admin"));

    const persisted = await pool.query(
      "SELECT status FROM api_reports WHERE id = $1",
      [report.id]
    );
    assert.equal(persisted.rows[0].status, "Em apuracao");

    console.log("API reports smoke test aprovado.");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await closeDatabase();
    await pool.end();
  }
}

main().catch(async (error) => {
  console.error(error);
  await closeDatabase();
  process.exit(1);
});
