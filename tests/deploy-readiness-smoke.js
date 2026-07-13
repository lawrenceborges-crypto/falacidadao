const assert = require("assert");
const childProcess = require("child_process");

function runDeployCheck(env = {}) {
  return childProcess.spawnSync(process.execPath, ["apps/api/scripts/production-readiness.js"], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: {
      ...process.env,
      NODE_ENV: "production",
      ...env
    }
  });
}

let result = runDeployCheck({
  DATABASE_URL: "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao",
  FALACIDADAO_TOKEN_SECRET: "falacidadao-local-development-secret",
  EMAIL_DEMO_MODE: "false",
  SMTP_HOST: "smtp.example.com",
  SMTP_FROM: "falacidadao@example.com",
  CORS_ORIGIN: "https://falacidadao.example.com",
  FALACIDADAO_STORAGE_PROVIDER: "gcs",
  FALACIDADAO_GCS_BUCKET: "falacidadao-anexos"
});

assert.notEqual(result.status, 0);
assert.match(result.stderr + result.stdout, /TOKEN_SECRET/);

result = runDeployCheck({
  DATABASE_URL: "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao",
  FALACIDADAO_TOKEN_SECRET: "prod-secret-with-enough-length",
  EMAIL_DEMO_MODE: "false",
  SMTP_HOST: "smtp.example.com",
  SMTP_FROM: "falacidadao@example.com",
  CORS_ORIGIN: "https://falacidadao.example.com",
  FALACIDADAO_STORAGE_PROVIDER: "gcs",
  FALACIDADAO_GCS_BUCKET: "falacidadao-anexos"
});

const deployOutput = result.stderr + result.stdout;
if (result.status !== 0 && /ECONNREFUSED/.test(deployOutput)) {
  console.log("Deploy check completo ignorado: banco PostgreSQL local de teste esta desligado.");
} else {
  assert.equal(result.status, 0, deployOutput);
  assert.match(result.stdout, /Deploy check aprovado/);
}

console.log("Deploy readiness smoke test aprovado.");
