const assert = require("assert");
const childProcess = require("child_process");

function runNode(script, env = {}) {
  return childProcess.spawnSync(process.execPath, ["-e", script], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: {
      ...process.env,
      ...env
    }
  });
}

let result = runNode(
  "const { createServer } = require('./apps/api/src/server'); createServer();",
  {
    NODE_ENV: "production",
    DATABASE_URL: "postgres://x:y@localhost:5433/z",
    FALACIDADAO_TOKEN_SECRET: "falacidadao-local-development-secret",
    EMAIL_DEMO_MODE: "false",
    SMTP_HOST: "smtp.example.com",
    SMTP_FROM: "noreply@example.com",
    CORS_ORIGIN: "https://example.com",
    FALACIDADAO_STORAGE_PROVIDER: "gcs",
    FALACIDADAO_GCS_BUCKET: "falacidadao-anexos"
  }
);
assert.notEqual(result.status, 0);
assert.match(result.stderr + result.stdout, /TOKEN_SECRET/);

result = runNode(
  "const { createServer } = require('./apps/api/src/server'); const s = createServer(); s.listen(0, async () => { const port = s.address().port; const r = await fetch(`http://127.0.0.1:${port}/health`); console.log(r.headers.get('access-control-allow-origin')); s.close(); });",
  {
    NODE_ENV: "production",
    DATABASE_URL: "postgres://falacidadao:falacidadao_local_password@localhost:5433/falacidadao",
    FALACIDADAO_TOKEN_SECRET: "prod-secret-with-enough-length",
    EMAIL_DEMO_MODE: "false",
    SMTP_HOST: "smtp.example.com",
    SMTP_FROM: "falacidadao@example.com",
    CORS_ORIGIN: "https://falacidadao.example.com",
    FALACIDADAO_STORAGE_PROVIDER: "gcs",
    FALACIDADAO_GCS_BUCKET: "falacidadao-anexos"
  }
);
assert.equal(result.status, 0, result.stderr);
assert.match(result.stdout, /https:\/\/falacidadao\.example\.com/);

console.log("Operational config smoke test aprovado.");
