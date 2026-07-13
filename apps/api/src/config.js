const DEFAULT_TOKEN_SECRET = "falacidadao-local-development-secret";

function isProduction() {
  return process.env.NODE_ENV === "production";
}

function corsOrigin() {
  return process.env.CORS_ORIGIN || "*";
}

function validateRuntimeConfig() {
  if (!isProduction()) return;

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL e obrigatorio em producao.");
  }

  if (!process.env.FALACIDADAO_TOKEN_SECRET || process.env.FALACIDADAO_TOKEN_SECRET === DEFAULT_TOKEN_SECRET) {
    throw new Error("FALACIDADAO_TOKEN_SECRET seguro e obrigatorio em producao.");
  }

  if (process.env.EMAIL_DEMO_MODE === "true") {
    throw new Error("EMAIL_DEMO_MODE=true nao e permitido em producao.");
  }

  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) {
    throw new Error("SMTP_HOST e SMTP_FROM sao obrigatorios em producao.");
  }

  if (!process.env.CORS_ORIGIN || process.env.CORS_ORIGIN === "*") {
    throw new Error("CORS_ORIGIN restrito e obrigatorio em producao.");
  }

  const storageProvider = process.env.FALACIDADAO_STORAGE_PROVIDER || "local";
  if (!["s3", "gcs"].includes(storageProvider)) {
    throw new Error("FALACIDADAO_STORAGE_PROVIDER=s3 ou gcs e obrigatorio em producao.");
  }

  const requiredStorageVars = storageProvider === "gcs"
    ? ["FALACIDADAO_GCS_BUCKET"]
    : [
        "FALACIDADAO_S3_ENDPOINT",
        "FALACIDADAO_S3_BUCKET",
        "FALACIDADAO_S3_ACCESS_KEY_ID",
        "FALACIDADAO_S3_SECRET_ACCESS_KEY"
      ];
  const missingStorageVars = requiredStorageVars.filter((name) => !process.env[name]);
  if (missingStorageVars.length) {
    throw new Error(`Configuracao de storage ausente em producao: ${missingStorageVars.join(", ")}.`);
  }
}

module.exports = {
  DEFAULT_TOKEN_SECRET,
  corsOrigin,
  validateRuntimeConfig
};
