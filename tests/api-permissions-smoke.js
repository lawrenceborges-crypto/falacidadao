const assert = require("assert");
const { createServer, closeDatabase } = require("../apps/api/src/server");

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

async function login(baseUrl, email) {
  const result = await request(baseUrl, "/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password: "1234" })
  });
  assert.equal(result.response.status, 200, `login failed for ${email}`);
  return result.body.token;
}

async function main() {
  process.env.DATABASE_URL = databaseUrl;
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const commercialToken = await login(baseUrl, "comercial@jornaldeuberaba.com.br");
    const marketingToken = await login(baseUrl, "marketing@jornaldeuberaba.com.br");
    const biToken = await login(baseUrl, "bi@jornaldeuberaba.com.br");
    const journalismToken = await login(baseUrl, "jornalismo@jornaldeuberaba.com.br");
    const citizenToken = await login(baseUrl, "cidadao@exemplo.com");

    let result = await request(baseUrl, "/admin/advertisements", {
      headers: { Authorization: `Bearer ${commercialToken}` }
    });
    assert.equal(result.response.status, 200, "commercial should read ads");

    result = await request(baseUrl, "/admin/advertisements", {
      method: "POST",
      headers: { Authorization: `Bearer ${commercialToken}` },
      body: JSON.stringify({
        advertiserName: "Permissao Comercial",
        campaignTitle: `Permissao ${Date.now()}`,
        imageUrl: "./assets/falacidadao.png",
        startsAt: "2026-01-01",
        endsAt: "2026-12-31",
        status: "paused"
      })
    });
    assert.equal(result.response.status, 201, "commercial should create ads");

    result = await request(baseUrl, "/admin/dashboard/summary", {
      headers: { Authorization: `Bearer ${biToken}` }
    });
    assert.equal(result.response.status, 200, "BI should read dashboard");

    for (const [label, token, pathname] of [
      ["commercial dashboard", commercialToken, "/admin/dashboard/summary"],
      ["marketing ads", marketingToken, "/admin/advertisements"],
      ["BI ads", biToken, "/admin/advertisements"],
      ["journalism ads", journalismToken, "/admin/advertisements"],
      ["citizen ads", citizenToken, "/admin/advertisements"]
    ]) {
      result = await request(baseUrl, pathname, {
        headers: { Authorization: `Bearer ${token}` }
      });
      assert.equal(result.response.status, 403, `${label} should be forbidden`);
    }

    console.log("API permissions smoke test aprovado.");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await closeDatabase();
  }
}

main().catch(async (error) => {
  console.error(error);
  await closeDatabase();
  process.exit(1);
});
