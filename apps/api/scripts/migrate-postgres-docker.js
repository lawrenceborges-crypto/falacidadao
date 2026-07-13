const childProcess = require("child_process");
function run(args) {
  const command = `docker ${args.join(" ")}`;
  const result = childProcess.spawnSync("cmd.exe", ["/c", command], {
    cwd: process.cwd(),
    encoding: "utf8",
    shell: false,
    stdio: "inherit"
  });

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

run(["cp", "apps/api/sql/001_api_schema.sql", "falacidadao-postgres:/tmp/001_api_schema.sql"]);
run(["cp", "apps/api/sql/002_seed_api_data.sql", "falacidadao-postgres:/tmp/002_seed_api_data.sql"]);
run(["exec", "falacidadao-postgres", "psql", "-U", "falacidadao", "-d", "falacidadao", "-f", "/tmp/001_api_schema.sql"]);
run(["exec", "falacidadao-postgres", "psql", "-U", "falacidadao", "-d", "falacidadao", "-f", "/tmp/002_seed_api_data.sql"]);

console.log("PostgreSQL migrado e semeado com sucesso via Docker.");
