const assert = require("assert");

process.env.DATABASE_URL = process.env.DATABASE_URL || "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao";
process.env.EMAIL_DEMO_MODE = "true";

const { createServer, closeDatabase } = require("../apps/api/src/server");

async function request(baseUrl, pathname, options = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const body = await response.json().catch(() => null);
  return { response, body };
}

async function main() {
  const api = createServer();
  await new Promise((resolve) => api.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${api.address().port}`;
  const email = `cidadao.frontend.${Date.now()}@exemplo.com`;

  try {
    let result = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Cidadao Frontend",
        email,
        password: "1234"
      })
    });
    assert.equal(result.response.status, 201);
    assert.ok(result.body.token, "Cadastro deve retornar token para confirmar e-mail.");
    assert.ok(result.body.email.demoCode, "Modo demo deve retornar codigo para teste local.");
    assert.ok(result.body.email.expiresAt, "Codigo deve retornar data de expiracao.");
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
    assert.ok(result.body.email.demoCode, "Reenvio deve gerar novo codigo demo.");
    assert.ok(result.body.email.expiresAt, "Reenvio deve retornar nova expiracao.");
    const newCode = result.body.email.demoCode;

    result = await request(baseUrl, "/auth/email-confirmation/confirm", {
      method: "POST",
      headers: { Authorization: `Bearer ${confirmationToken}` },
      body: JSON.stringify({ code: originalCode })
    });
    assert.equal(result.response.status, 400, "Codigo antigo nao deve validar apos reenvio.");

    result = await request(baseUrl, "/auth/email-confirmation/confirm", {
      method: "POST",
      headers: { Authorization: `Bearer ${confirmationToken}` },
      body: JSON.stringify({ code: newCode })
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.body.user.status, "active");

    result = await request(baseUrl, "/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password: "1234" })
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.token);
    const citizenToken = result.body.token;

    result = await request(baseUrl, "/reports", {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenToken}` },
      body: JSON.stringify({
        category: "Limpeza urbana",
        neighborhood: "Centro",
        description: "Relato criado pelo fluxo frontend/API.",
        identityType: "identified"
      })
    });
    assert.equal(result.response.status, 201);
    assert.match(result.body.protocol, /^#FC-\d{4}-\d{6}$/);
    const report = result.body;

    result = await request(baseUrl, `/reports/${encodeURIComponent(report.protocol)}/attachments`, {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenToken}` },
      body: JSON.stringify({
        fileName: "frontend-fluxo.png",
        mimeType: "image/png",
        dataBase64: Buffer.from("frontend attachment").toString("base64")
      })
    });
    assert.equal(result.response.status, 201);
    assert.equal(result.body.kind, "image");

    result = await request(baseUrl, "/reports/my", {
      headers: { Authorization: `Bearer ${citizenToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(result.body.some((report) => report.description === "Relato criado pelo fluxo frontend/API."));

    result = await request(baseUrl, "/advertisements/serve?screen=citizen_home");
    assert.equal(result.response.status, 200);
    assert.ok(result.body.id);
    const adId = result.body.id;

    result = await request(baseUrl, `/advertisements/${adId}/impressions`, {
      method: "POST",
      body: JSON.stringify({ eventKey: `frontend-flow-impression-${Date.now()}` })
    });
    assert.equal(result.response.status, 202);

    result = await request(baseUrl, `/advertisements/${adId}/clicks`, {
      method: "POST",
      body: JSON.stringify({ eventKey: `frontend-flow-click-${Date.now()}` })
    });
    assert.equal(result.response.status, 202);

    result = await request(baseUrl, "/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "admin@jornaldeuberaba.com.br",
        password: "1234"
      })
    });
    assert.equal(result.response.status, 200);
    const adminToken = result.body.token;

    result = await request(baseUrl, "/admin/advertisements", {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(Array.isArray(result.body));

    result = await request(baseUrl, "/admin/dashboard/summary", {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(result.response.status, 200);
    assert.ok(Number(result.body.registeredUsers) >= 1);
    assert.ok(Number(result.body.advertisementImpressions) >= 1);
    assert.ok(Number(result.body.advertisementClicks) >= 1);

    console.log("Frontend API flow smoke test aprovado.");
  } finally {
    await new Promise((resolve) => api.close(resolve));
    await closeDatabase();
  }
}

main().catch(async (error) => {
  await closeDatabase();
  console.error(error);
  process.exit(1);
});
