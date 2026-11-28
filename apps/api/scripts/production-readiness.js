const { Client } = require("pg");

const { loadEnvFile } = require("../src/env");
const { validateRuntimeConfig } = require("../src/config");

loadEnvFile();

const requiredTables = [
  "api_users",
  "api_email_confirmations",
  "api_marketing_consents",
  "api_advertisements",
  "api_advertisement_impressions",
  "api_advertisement_clicks",
  "api_reports",
  "api_report_messages",
  "api_report_attachments",
  "api_field_devices",
  "api_field_items"
];

async function checkDatabase() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query("SELECT 1");

  const result = await client.query(
    `SELECT tablename
     FROM pg_tables
     WHERE schemaname = 'public'
       AND tablename = ANY($1::text[])
     ORDER BY tablename`,
    [requiredTables]
  );

  await client.end();

  const found = new Set(result.rows.map((row) => row.tablename));
  const missing = requiredTables.filter((table) => !found.has(table));
  if (missing.length) {
    throw new Error(`Tabelas obrigatorias ausentes: ${missing.join(", ")}`);
  }
}

async function main() {
  process.env.NODE_ENV = "production";
  validateRuntimeConfig();
  await checkDatabase();

  console.log("Deploy check aprovado.");
  console.log(`API pronta para porta ${process.env.PORT || 3001}.`);
  console.log(`CORS liberado para ${process.env.CORS_ORIGIN}.`);
  console.log(`Storage de anexos: ${process.env.FALACIDADAO_STORAGE_PROVIDER}.`);
}

main().catch((error) => {
  const detail = error.message || error.code || error.errors?.map((item) => item.code || item.message).join(", ") || "erro desconhecido";
  console.error(`Deploy check falhou: ${detail}`);
  process.exit(1);
});
