const childProcess = require("child_process");
function run(command) {
  return childProcess.spawnSync("cmd.exe", ["/c", command], {
    cwd: process.cwd(),
    encoding: "utf8",
    shell: false
  });
}

const health = run("docker exec falacidadao-postgres pg_isready -U falacidadao -d falacidadao");
if (health.status !== 0) {
  if (health.stderr) console.error(health.stderr.trim());
  console.error("PostgreSQL nao esta verificavel. Abra o Docker Desktop e execute: npm.cmd run db:up");
  process.exit(1);
}

const tables = run("docker exec falacidadao-postgres psql -U falacidadao -d falacidadao -tAc \"SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_name LIKE 'api_%';\"");
if (tables.status !== 0 || Number(tables.stdout.trim()) < 7) {
  if (tables.stderr) console.error(tables.stderr.trim());
  console.error("Schema PostgreSQL incompleto. Execute: npm.cmd run db:migrate");
  process.exit(1);
}

const seed = run("docker exec falacidadao-postgres psql -U falacidadao -d falacidadao -tAc \"SELECT (SELECT COUNT(*) FROM api_users) || ',' || (SELECT COUNT(*) FROM api_advertisements) || ',' || (SELECT COUNT(*) FROM api_reports);\"");
if (seed.status !== 0) {
  console.error(seed.stderr || seed.stdout);
  process.exit(1);
}

const [users, ads, reports] = seed.stdout.trim().split(",").map(Number);
if (users < 6 || ads < 1 || reports < 1) {
  console.error("Carga inicial incompleta. Execute: npm.cmd run db:migrate");
  process.exit(1);
}

console.log("PostgreSQL pronto para a proxima etapa.");
