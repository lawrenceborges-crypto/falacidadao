const assert = require("assert");
const childProcess = require("child_process");
const fs = require("fs");
const path = require("path");

process.env.DATABASE_URL = process.env.DATABASE_URL || "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao";
process.env.FALACIDADAO_UPLOAD_DIR = path.resolve(__dirname, "..", ".tmp", `uploads-${Date.now()}`);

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
  childProcess.execFileSync(process.execPath, [path.resolve(__dirname, "..", "apps", "api", "scripts", "migrate-postgres.js")], {
    env: process.env,
    stdio: "ignore"
  });

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const suffix = Date.now();

  try {
    const citizenToken = await login(baseUrl, "cidadao@exemplo.com");
    const adminToken = await login(baseUrl, "admin@jornaldeuberaba.com.br");

    let result = await request(baseUrl, "/reports", {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenToken}` },
      body: JSON.stringify({
        category: "Buraco na via",
        neighborhood: "Centro",
        description: `Denuncia com anexo ${suffix}`,
        identityType: "identified"
      })
    });
    assert.equal(result.response.status, 201);
    const report = result.body;

    const pngBytes = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=", "base64");
    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}/attachments`, {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenToken}` },
      body: JSON.stringify({
        fileName: "foto-teste.png",
        mimeType: "image/png",
        dataBase64: pngBytes.toString("base64")
      })
    });
    assert.equal(result.response.status, 201);
    assert.equal(result.body.kind, "image");
    assert.equal(result.body.mimeType, "image/png");
    assert.equal(result.body.sizeBytes, pngBytes.length);
    assert.ok(!Object.hasOwn(result.body, "storagePath"), "Caminho interno do arquivo nao deve ser exposto.");
    const attachment = result.body;

    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}/attachments`, {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.some((item) => item.id === attachment.id));

    const download = await fetch(`${baseUrl}/reports/${encodeURIComponent(report.protocol)}/attachments/${encodeURIComponent(attachment.id)}`, {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(download.status, 200);
    assert.match(download.headers.get("content-type"), /^image\/png/);
    assert.equal(Buffer.from(await download.arrayBuffer()).length, pngBytes.length);

    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}/attachments`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.some((item) => item.id === attachment.id));

    const persisted = await pool.query(
      "SELECT original_name, mime_type, size_bytes FROM api_report_attachments WHERE id = $1",
      [attachment.id]
    );
    assert.equal(persisted.rows[0].original_name, "foto-teste.png");
    assert.equal(persisted.rows[0].mime_type, "image/png");
    assert.equal(Number(persisted.rows[0].size_bytes), pngBytes.length);

    console.log("API attachments smoke test aprovado.");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await closeDatabase();
    await pool.end();
    fs.rmSync(process.env.FALACIDADAO_UPLOAD_DIR, { recursive: true, force: true });
  }
}

main().catch(async (error) => {
  console.error(error);
  await closeDatabase();
  process.exit(1);
});
