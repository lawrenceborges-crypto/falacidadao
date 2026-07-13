const childProcess = require("child_process");
const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

const { loadEnvFile } = require("../src/env");

loadEnvFile();

const backupDir = path.resolve(process.cwd(), "backups");
fs.mkdirSync(backupDir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const sqlBackupFile = path.join(backupDir, `falacidadao-${stamp}.sql`);
const jsonBackupFile = path.join(backupDir, `falacidadao-${stamp}.json`);
const databaseUrl =
  process.env.DATABASE_URL ||
  "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao";

function createDockerDump() {
  const dump = childProcess.spawnSync(
    "docker",
    [
      "exec",
      "falacidadao-postgres",
      "pg_dump",
      "-U",
      "falacidadao",
      "-d",
      "falacidadao",
      "--clean",
      "--if-exists"
    ],
    {
      cwd: process.cwd(),
      encoding: "utf8",
      shell: false
    }
  );

  if (dump.status !== 0) {
    const detail = (dump.stderr || dump.stdout || "Falha ao executar pg_dump via Docker.").trim();
    console.warn(`Backup SQL via Docker indisponivel: ${detail}`);
    return false;
  }

  fs.writeFileSync(sqlBackupFile, dump.stdout);
  console.log(`Backup SQL criado em ${sqlBackupFile}`);
  return true;
}

async function createJsonBackup() {
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  const tablesResult = await client.query(
    "select tablename from pg_tables where schemaname = 'public' order by tablename"
  );

  const tables = {};
  for (const row of tablesResult.rows) {
    const tableName = row.tablename;
    const dataResult = await client.query(`select * from "${tableName}"`);
    tables[tableName] = dataResult.rows;
  }

  await client.end();

  const backup = {
    generatedAt: new Date().toISOString(),
    database: "falacidadao",
    format: "json-fallback",
    tables
  };

  fs.writeFileSync(jsonBackupFile, `${JSON.stringify(backup, null, 2)}\n`);
  console.log(`Backup JSON criado em ${jsonBackupFile}`);
}

async function main() {
  if (createDockerDump()) return;

  try {
    await createJsonBackup();
  } catch (error) {
    console.error(`Falha ao gerar backup PostgreSQL: ${error.message}`);
    process.exit(1);
  }
}

main();
