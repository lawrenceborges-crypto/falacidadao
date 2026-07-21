const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "falacidadao-api-"));
process.env.DATABASE_URL = "";
process.env.FALACIDADAO_DB_PATH = path.join(tempDir, "db.json");
process.env.PORT = "0";

const { createServer } = require("../apps/api/src/server");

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
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    let result = await request(baseUrl, "/health");
    assert.equal(result.response.status, 200);
    assert.equal(result.body.status, "ok");

    result = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Cidadao Demo Email",
        email: `demo-${Date.now()}@exemplo.com`,
        password: "1234"
      })
    });
    assert.equal(result.response.status, 201);
    assert.equal(result.body.email.mode, "demo");
    assert.match(result.body.email.demoEmailCode, /^\d{4}$/);

    result = await request(baseUrl, "/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "admin@jornaldeuberaba.com.br",
        password: "1234"
      })
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.token);
    assert.equal(result.body.user.profile, "general_admin");
    const token = result.body.token;

    result = await request(baseUrl, "/admin/dashboard/summary", {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.registeredUsers >= 5);

    result = await request(baseUrl, "/users/me/marketing-consents", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        allowEmailCommunications: true,
        allowWhatsappMessages: false,
        allowReportUpdates: true,
        allowCampaignsNewsInstitutional: false
      })
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.allowEmailCommunications, true);
    assert.equal(result.body.allowWhatsappMessages, false);

    result = await request(baseUrl, "/admin/advertisements", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        advertiserName: "Teste Comercial",
        campaignTitle: "Campanha API",
        imageUrl: "./assets/falacidadao.png",
        destinationUrl: "https://www.jornaldeuberaba.com.br",
        startsAt: "2026-01-01",
        endsAt: "2026-12-31",
        status: "active"
      })
    });
    assert.equal(result.response.status, 201);
    const adId = result.body.id;

    result = await request(baseUrl, `/advertisements/${adId}/impressions`, {
      method: "POST",
      body: JSON.stringify({ eventKey: "impression-smoke-1" })
    });
    assert.equal(result.response.status, 202);

    result = await request(baseUrl, `/advertisements/${adId}/impressions`, {
      method: "POST",
      body: JSON.stringify({ eventKey: "impression-smoke-1" })
    });
    assert.equal(result.response.status, 202);
    assert.equal(result.body.duplicated, true);

    result = await request(baseUrl, `/advertisements/${adId}/clicks`, {
      method: "POST",
      body: JSON.stringify({ eventKey: "click-smoke-1" })
    });
    assert.equal(result.response.status, 202);

    const persisted = JSON.parse(fs.readFileSync(process.env.FALACIDADAO_DB_PATH, "utf8"));
    assert.equal(persisted.marketingConsents.length, 1);
    assert.ok(persisted.advertisements.some((ad) => ad.id === adId));
    assert.equal(persisted.advertisementImpressions.length, 1);
    assert.equal(persisted.advertisementClicks.length, 1);

    console.log("API smoke test aprovado.");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
