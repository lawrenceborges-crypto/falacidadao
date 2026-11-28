const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "falacidadao-field-"));
// FIELD_TEST_DATABASE_URL permite rodar o mesmo fluxo contra PostgreSQL.
process.env.DATABASE_URL = process.env.FIELD_TEST_DATABASE_URL || "";
process.env.FALACIDADAO_DB_PATH = path.join(tempDir, "db.json");
process.env.FALACIDADAO_UPLOAD_DIR = path.join(tempDir, "uploads");
process.env.FALACIDADAO_STORAGE_PROVIDER = "local";
process.env.PORT = "0";
// Garante o rascunho local (sem chamadas externas de IA) no teste.
delete process.env.OPENAI_API_KEY;
delete process.env.GEMINI_API_KEY;
delete process.env.ANTHROPIC_API_KEY;

const { createServer, closeDatabase } = require("../apps/api/src/server");

async function request(baseUrl, pathname, options = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return { response, buffer: Buffer.from(await response.arrayBuffer()) };
  }
  const text = await response.text();
  return { response, body: text ? JSON.parse(text) : null };
}

async function login(baseUrl, email) {
  const result = await request(baseUrl, "/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password: "1234" })
  });
  assert.equal(result.response.status, 200);
  return { token: result.body.token, user: result.body.user };
}

async function main() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const admin = await login(baseUrl, "admin@jornaldeuberaba.com.br");
    const journalist = await login(baseUrl, "jornalismo@jornaldeuberaba.com.br");
    const citizen = await login(baseUrl, "cidadao@exemplo.com");
    const auth = (session) => ({ Authorization: `Bearer ${session.token}` });

    // Jornalismo nao gerencia dispositivos.
    let result = await request(baseUrl, "/admin/field-devices", { headers: auth(journalist) });
    assert.equal(result.response.status, 403);

    // Dispositivo nao pode pertencer a cidadao.
    result = await request(baseUrl, "/admin/field-devices", {
      method: "POST",
      headers: auth(admin),
      body: JSON.stringify({ label: "Galaxy S26 - teste", userId: citizen.user.id })
    });
    assert.equal(result.response.status, 400);

    result = await request(baseUrl, "/admin/field-devices", {
      method: "POST",
      headers: auth(admin),
      body: JSON.stringify({ label: "Galaxy S26 - Reporter 01", userId: journalist.user.id })
    });
    assert.equal(result.response.status, 201);
    const deviceKey = result.body.deviceKey;
    const deviceId = result.body.device.id;
    assert.match(deviceKey, /^fcd_/);
    assert.equal(result.body.device.keyHash, undefined);

    if (!process.env.DATABASE_URL) {
      const persistedDb = JSON.parse(fs.readFileSync(process.env.FALACIDADAO_DB_PATH, "utf8"));
      assert.ok(!JSON.stringify(persistedDb.fieldDevices).includes(deviceKey), "chave nao pode ser persistida em texto puro");
    }

    // Chave invalida.
    result = await request(baseUrl, "/field/ingest", {
      method: "POST",
      headers: { "X-Device-Key": "fcd_invalida" },
      body: JSON.stringify({ clientId: "x", text: "teste" })
    });
    assert.equal(result.response.status, 401);

    const deviceHeaders = { "X-Device-Key": deviceKey };

    // Validacao.
    result = await request(baseUrl, "/field/ingest", {
      method: "POST",
      headers: deviceHeaders,
      body: JSON.stringify({ text: "sem clientId" })
    });
    assert.equal(result.response.status, 400);

    result = await request(baseUrl, "/field/ingest", {
      method: "POST",
      headers: deviceHeaders,
      body: JSON.stringify({ clientId: "n-1", kind: "note", text: "x", latitude: 200, longitude: 10 })
    });
    assert.equal(result.response.status, 400);

    // Nota de campo (capturedAt em epoch segundos, como o %TIMES do Tasker).
    const note = {
      clientId: "s26-note-0001",
      kind: "note",
      text: "Alagamento na Avenida Leopoldino de Oliveira apos chuva forte; transito interditado em um sentido.",
      capturedAt: Math.floor(Date.now() / 1000) - 60,
      latitude: -19.7477,
      longitude: -47.9392,
      accuracy: 8,
      locationLabel: "Centro, Uberaba"
    };
    result = await request(baseUrl, "/field/ingest", { method: "POST", headers: deviceHeaders, body: JSON.stringify(note) });
    assert.equal(result.response.status, 201);
    assert.equal(result.body.duplicated, false);
    const noteId = result.body.item.id;
    assert.equal(result.body.item.userId, journalist.user.id);

    // Reenvio (fila offline) e idempotente.
    result = await request(baseUrl, "/field/ingest", { method: "POST", headers: deviceHeaders, body: JSON.stringify(note) });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.duplicated, true);
    assert.equal(result.body.item.id, noteId);

    // Foto.
    const photoBytes = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
    result = await request(baseUrl, "/field/ingest", {
      method: "POST",
      headers: deviceHeaders,
      body: JSON.stringify({
        clientId: "s26-photo-0001",
        fileName: "20261128_101500.jpg",
        mimeType: "image/jpeg",
        dataBase64: photoBytes.toString("base64"),
        text: "Carros ilhados no cruzamento."
      })
    });
    assert.equal(result.response.status, 201);
    const photoId = result.body.item.id;
    assert.equal(result.body.item.kind, "photo");
    assert.ok(result.body.item.media.downloadUrl);

    // Tipo nao permitido.
    result = await request(baseUrl, "/field/ingest", {
      method: "POST",
      headers: deviceHeaders,
      body: JSON.stringify({ clientId: "s26-exe", mimeType: "application/x-msdownload", dataBase64: "AAAA" })
    });
    assert.equal(result.response.status, 400);

    // Fila editorial.
    result = await request(baseUrl, "/admin/field-items?status=received", { headers: auth(journalist) });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.filter((item) => item.deviceId === deviceId).length, 2);

    result = await request(baseUrl, "/admin/field-items", { headers: auth(citizen) });
    assert.equal(result.response.status, 403);

    result = await request(baseUrl, `/admin/field-items/${photoId}/media`, { headers: auth(journalist) });
    assert.equal(result.response.status, 200);
    assert.ok(result.buffer.equals(photoBytes));

    // Rascunho consolidando nota + foto.
    result = await request(baseUrl, `/admin/field-items/${noteId}/generate-draft`, {
      method: "POST",
      headers: auth(journalist),
      body: JSON.stringify({ relatedItemIds: [photoId] })
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.status, "draft_generated");
    assert.equal(result.body.draft.provider, "local");
    assert.deepEqual(result.body.draft.sourceItemIds, [noteId, photoId]);
    assert.ok(result.body.draft.paragraphs.length >= 4);

    // Revisao humana.
    result = await request(baseUrl, `/admin/field-items/${noteId}/status`, {
      method: "PATCH",
      headers: auth(journalist),
      body: JSON.stringify({ status: "approved" })
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.status, "approved");
    assert.equal(result.body.reviewedBy, journalist.user.id);

    // Revogacao bloqueia novos envios.
    result = await request(baseUrl, `/admin/field-devices/${deviceId}/revoke`, { method: "POST", headers: auth(admin) });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.status, "revoked");
    assert.ok(result.body.lastSeenAt);

    result = await request(baseUrl, "/field/ingest", {
      method: "POST",
      headers: deviceHeaders,
      body: JSON.stringify({ clientId: "s26-note-0002", text: "apos revogacao" })
    });
    assert.equal(result.response.status, 401);

    console.log("Field ingest smoke test aprovado.");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await closeDatabase();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
