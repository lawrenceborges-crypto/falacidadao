const assert = require("assert");
const { createServer, closeDatabase } = require("../apps/api/src/server");
const { Pool } = require("../apps/api/node_modules/pg");

const databaseUrl = process.env.DATABASE_URL || "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao";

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
  process.env.DATABASE_URL = databaseUrl;
  const pool = new Pool({ connectionString: databaseUrl });
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const suffix = Date.now();

  try {
    let result = await request(baseUrl, "/health");
    assert.equal(result.response.status, 200);
    assert.equal(result.body.db, "postgres");

    result = await request(baseUrl, "/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "admin@jornaldeuberaba.com.br",
        password: "1234"
      })
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.user.profile, "general_admin");
    const token = result.body.token;

    result = await request(baseUrl, "/users/me/marketing-consents", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        allowEmailCommunications: true,
        allowWhatsappMessages: true,
        allowReportUpdates: true,
        allowCampaignsNewsInstitutional: false
      })
    });
    assert.equal(result.response.status, 200);
    const consentId = result.body.id;
    const consent = await pool.query("SELECT id FROM api_marketing_consents WHERE id = $1", [consentId]);
    assert.equal(consent.rows.length, 1);

    result = await request(baseUrl, "/admin/advertisements", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        advertiserName: "Teste PostgreSQL",
        campaignTitle: `Campanha PG ${suffix}`,
        imageUrl: "./assets/falacidadao.png",
        destinationUrl: "https://www.jornaldeuberaba.com.br",
        startsAt: "2026-01-01",
        endsAt: "2026-12-31",
        status: "active"
      })
    });
    assert.equal(result.response.status, 201);
    const adId = result.body.id;
    const ad = await pool.query("SELECT id FROM api_advertisements WHERE id = $1", [adId]);
    assert.equal(ad.rows.length, 1);

    result = await request(baseUrl, `/advertisements/${adId}/impressions`, {
      method: "POST",
      body: JSON.stringify({ eventKey: `pg-impression-${suffix}` })
    });
    assert.equal(result.response.status, 202);

    result = await request(baseUrl, `/advertisements/${adId}/impressions`, {
      method: "POST",
      body: JSON.stringify({ eventKey: `pg-impression-${suffix}` })
    });
    assert.equal(result.response.status, 202);
    assert.equal(result.body.duplicated, true);

    result = await request(baseUrl, `/advertisements/${adId}/clicks`, {
      method: "POST",
      body: JSON.stringify({ eventKey: `pg-click-${suffix}` })
    });
    assert.equal(result.response.status, 202);

    const events = await pool.query(
      `SELECT
        (SELECT COUNT(*)::int FROM api_advertisement_impressions WHERE advertisement_id = $1) AS impressions,
        (SELECT COUNT(*)::int FROM api_advertisement_clicks WHERE advertisement_id = $1) AS clicks,
        (SELECT impressions::int FROM api_advertisements WHERE id = $1) AS ad_impressions,
        (SELECT clicks::int FROM api_advertisements WHERE id = $1) AS ad_clicks`,
      [adId]
    );
    assert.equal(events.rows[0].impressions, 1);
    assert.equal(events.rows[0].clicks, 1);
    assert.equal(events.rows[0].ad_impressions, 1);
    assert.equal(events.rows[0].ad_clicks, 1);

    console.log("API PostgreSQL smoke test aprovado.");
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
