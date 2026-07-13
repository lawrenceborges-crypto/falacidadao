const { loadEnvFile } = require("../src/env");

loadEnvFile();

async function main() {
  const { Client } = require("pg");
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const tables = await client.query(
    "SELECT COUNT(*)::int AS count FROM information_schema.tables WHERE table_schema = $1 AND table_name LIKE $2",
    ["public", "api_%"]
  );
  const seed = await client.query(`
    SELECT
      (SELECT COUNT(*) FROM api_users)::int AS users,
      (SELECT COUNT(*) FROM api_advertisements)::int AS advertisements,
      (SELECT COUNT(*) FROM api_reports)::int AS reports
  `);

  console.log(`Tabelas API: ${tables.rows[0].count}`);
  console.log(`Usuarios: ${seed.rows[0].users}`);
  console.log(`Anuncios: ${seed.rows[0].advertisements}`);
  console.log(`Denuncias: ${seed.rows[0].reports}`);

  await client.end();
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
