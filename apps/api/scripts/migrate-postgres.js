const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { loadEnvFile } = require("../src/env");

loadEnvFile();

function requirePg() {
  try {
    return require("pg");
  } catch {
    throw new Error("Dependencia 'pg' nao instalada. Execute: cd apps/api && npm.cmd install --cache ..\\..\\.npm-cache");
  }
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(String(password), salt, 120000, 32, "sha256").toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL || "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao";
  const { Client } = requirePg();
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  const schemaPath = path.resolve(__dirname, "..", "sql", "001_api_schema.sql");
  await client.query(fs.readFileSync(schemaPath, "utf8"));

  const users = [
    ["comercial@jornaldeuberaba.com.br", "Comercial JU", "commercial"],
    ["marketing@jornaldeuberaba.com.br", "Marketing JU", "marketing"],
    ["bi@jornaldeuberaba.com.br", "Gestao BI", "bi_management"],
    ["jornalismo@jornaldeuberaba.com.br", "Redacao JU", "journalism"],
    ["admin@jornaldeuberaba.com.br", "Administrador Geral", "general_admin"],
    ["cidadao@exemplo.com", "Cidadao Demonstracao", "citizen"]
  ];

  for (const [email, name, profile] of users) {
    await client.query(
      `INSERT INTO api_users (email, name, profile, status, password_hash, email_confirmed_at)
       VALUES ($1, $2, $3, 'active', $4, now())
       ON CONFLICT (email) DO NOTHING`,
      [email, name, profile, hashPassword("1234")]
    );
  }

  const admin = await client.query("SELECT id FROM api_users WHERE email = $1", ["admin@jornaldeuberaba.com.br"]);
  await client.query(
    `INSERT INTO api_advertisements
      (advertiser_name, campaign_title, image_url, destination_url, screen, starts_at, ends_at, type, status, created_by)
     VALUES ($1, $2, $3, $4, 'all_site', DATE '2026-01-01', DATE '2026-12-31', 'institutional', 'active', $5)
     ON CONFLICT DO NOTHING`,
    [
      "Jornal de Uberaba",
      "Informacao de utilidade publica",
      "./assets/jornal-de-uberaba-logo.jpg",
      "https://www.jornaldeuberaba.com.br/pagina/26/falacidadao",
      admin.rows[0]?.id || null
    ]
  );

  await client.query(
    `INSERT INTO api_reports (protocol, status, category, neighborhood, description, identity_type, created_by_name, user_id)
     SELECT
       '#FC-2026-0001',
       'Aguardando resposta',
       'Iluminacao publica',
       'Centro',
       'Poste apagado na Rua Artur Machado, proximo a praca central, deixando o trecho escuro durante a noite.',
       'identified',
       'Cidadao Demonstracao',
       id
     FROM api_users
     WHERE email = 'cidadao@exemplo.com'
     ON CONFLICT (protocol) DO NOTHING`
  );

  await client.query(
    `INSERT INTO api_report_messages (report_id, user_id, author_role, message)
     SELECT report.id, report.user_id, 'citizen', report.description
     FROM api_reports report
     WHERE report.protocol = '#FC-2026-0001'
       AND NOT EXISTS (
         SELECT 1 FROM api_report_messages message WHERE message.report_id = report.id
       )`
  );

  await client.end();
  console.log("PostgreSQL migrado e semeado com sucesso.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
