const assert = require("assert");
const childProcess = require("child_process");
const fs = require("fs");
const path = require("path");

function runConfigCheck(env = {}) {
  return childProcess.spawnSync(process.execPath, ["-e", "const { validateRuntimeConfig } = require('./apps/api/src/config'); validateRuntimeConfig();"], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: {
      ...process.env,
      NODE_ENV: "production",
      DATABASE_URL: "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao",
      FALACIDADAO_TOKEN_SECRET: "prod-secret-with-enough-length",
      EMAIL_DEMO_MODE: "false",
      SMTP_HOST: "smtp.example.com",
      SMTP_FROM: "falacidadao@example.com",
      CORS_ORIGIN: "https://falacidadao.example.com",
      ...env
    }
  });
}

let result = runConfigCheck({ FALACIDADAO_STORAGE_PROVIDER: "local" });
assert.notEqual(result.status, 0);
assert.match(result.stderr + result.stdout, /STORAGE_PROVIDER=s3 ou gcs/);

result = runConfigCheck({
  FALACIDADAO_STORAGE_PROVIDER: "gcs",
  FALACIDADAO_GCS_BUCKET: "falacidadao-anexos"
});
assert.equal(result.status, 0, result.stderr + result.stdout);

result = runConfigCheck({
  FALACIDADAO_STORAGE_PROVIDER: "s3",
  FALACIDADAO_S3_ENDPOINT: "https://s3.example.com",
  FALACIDADAO_S3_BUCKET: "falacidadao",
  FALACIDADAO_S3_ACCESS_KEY_ID: "access-key",
  FALACIDADAO_S3_SECRET_ACCESS_KEY: "secret-key"
});
assert.equal(result.status, 0, result.stderr + result.stdout);

const envExample = fs.readFileSync(path.resolve(__dirname, "..", ".env.example"), "utf8");
assert(envExample.includes("FALACIDADAO_STORAGE_PROVIDER"), "Exemplo de env deve documentar provider de storage.");
assert(envExample.includes("FALACIDADAO_GCS_BUCKET"), "Exemplo de env deve documentar bucket Google Cloud Storage.");
assert(envExample.includes("FALACIDADAO_S3_BUCKET"), "Exemplo de env deve documentar bucket S3.");

console.log("Storage config smoke test aprovado.");
