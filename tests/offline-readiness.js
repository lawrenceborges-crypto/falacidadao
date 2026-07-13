const assert = require("assert");
const childProcess = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.resolve(__dirname, "..");
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "falacidadao-offline-"));

process.env.NODE_ENV = "development";
process.env.PORT = "0";
process.env.DATABASE_URL = "";
process.env.EMAIL_DEMO_MODE = "true";
process.env.FALACIDADAO_STORAGE_PROVIDER = "local";
process.env.FALACIDADAO_DB_PATH = path.join(tempDir, "db.json");
process.env.FALACIDADAO_UPLOAD_DIR = path.join(tempDir, "uploads");
process.env.CORS_ORIGIN = "http://localhost:4173";

const { createServer, closeDatabase } = require("../apps/api/src/server");

function runNodeScript(scriptPath) {
  const result = childProcess.spawnSync(process.execPath, [scriptPath], {
    cwd: root,
    encoding: "utf8",
    env: {
      ...process.env,
      DATABASE_URL: "",
      FALACIDADAO_DB_PATH: path.join(tempDir, "audit-db.json")
    }
  });
  assert.equal(result.status, 0, result.stderr + result.stdout);
}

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

async function main() {
  runNodeScript(path.join(root, "tests", "audit-local.js"));

  const api = createServer();
  await new Promise((resolve) => api.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${api.address().port}`;

  try {
    let result = await request(baseUrl, "/health");
    assert.equal(result.response.status, 200);
    assert.equal(result.body.db, true);

    const signupEmail = `offline-${Date.now()}@exemplo.com`;
    result = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Cidadao Offline",
        email: signupEmail,
        password: "1234"
      })
    });
    assert.equal(result.response.status, 201);
    assert.ok(result.body.email.demoCode);
    assert.ok(result.body.email.expiresAt);
    const confirmationToken = result.body.token;
    const originalCode = result.body.email.demoCode;

    result = await request(baseUrl, "/auth/email-confirmation/confirm", {
      method: "POST",
      headers: { Authorization: `Bearer ${confirmationToken}` },
      body: JSON.stringify({ code: "0000" })
    });
    assert.equal(result.response.status, 400);

    result = await request(baseUrl, "/auth/email-confirmation/resend", {
      method: "POST",
      headers: { Authorization: `Bearer ${confirmationToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.email.demoCode);
    const newCode = result.body.email.demoCode;

    result = await request(baseUrl, "/auth/email-confirmation/confirm", {
      method: "POST",
      headers: { Authorization: `Bearer ${confirmationToken}` },
      body: JSON.stringify({ code: originalCode })
    });
    assert.equal(result.response.status, 400);

    result = await request(baseUrl, "/auth/email-confirmation/confirm", {
      method: "POST",
      headers: { Authorization: `Bearer ${confirmationToken}` },
      body: JSON.stringify({ code: newCode })
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.user.status, "active");

    result = await request(baseUrl, "/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "cidadao@exemplo.com", password: "1234" })
    });
    assert.equal(result.response.status, 200);
    const token = result.body.token;

    result = await request(baseUrl, "/reports", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        category: "Iluminacao publica",
        neighborhood: "Centro",
        description: "Teste offline com persistencia local.",
        identityType: "identified"
      })
    });
    assert.equal(result.response.status, 201);
    const report = result.body;

    const attachmentBytes = Buffer.from("offline attachment");
    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}/attachments`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        fileName: "offline.png",
        mimeType: "image/png",
        dataBase64: attachmentBytes.toString("base64")
      })
    });
    assert.equal(result.response.status, 201);
    const attachment = result.body;

    const download = await fetch(`${baseUrl}/reports/${encodeURIComponent(report.protocol)}/attachments/${attachment.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(download.status, 200);
    assert.equal(Buffer.from(await download.arrayBuffer()).length, attachmentBytes.length);

    const persisted = JSON.parse(fs.readFileSync(process.env.FALACIDADAO_DB_PATH, "utf8"));
    assert.ok(persisted.reports.some((item) => item.id === report.id));
    assert.ok(persisted.reportAttachments.some((item) => item.id === attachment.id && item.storageProvider === "local"));

    console.log("Offline readiness test aprovado.");
    console.log("Modo offline validado com API local, banco JSON, storage local e anexos.");
  } finally {
    await new Promise((resolve) => api.close(resolve));
    await closeDatabase();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch(async (error) => {
  console.error(error);
  await closeDatabase();
  fs.rmSync(tempDir, { recursive: true, force: true });
  process.exit(1);
});
