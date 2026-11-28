const http = require("http");
const https = require("https");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { loadEnvFile } = require("./env");
loadEnvFile();
const { corsOrigin, validateRuntimeConfig } = require("./config");
const { sendEmailConfirmation } = require("./email-service");
const { handleFieldRoutes } = require("./field-ingest");
const { jsonFieldRepository, pgFieldRepository } = require("./field-repository");

const PORT = Number(process.env.PORT || 3001);
const DB_PATH = process.env.FALACIDADAO_DB_PATH || path.resolve(__dirname, "..", "data", "db.json");
const UPLOAD_DIR = process.env.FALACIDADAO_UPLOAD_DIR || path.resolve(__dirname, "..", "uploads");
const STORAGE_PROVIDER = process.env.FALACIDADAO_STORAGE_PROVIDER || "local";
const S3_ENDPOINT = process.env.FALACIDADAO_S3_ENDPOINT || "";
const S3_BUCKET = process.env.FALACIDADAO_S3_BUCKET || "";
const S3_REGION = process.env.FALACIDADAO_S3_REGION || "auto";
const S3_ACCESS_KEY_ID = process.env.FALACIDADAO_S3_ACCESS_KEY_ID || "";
const S3_SECRET_ACCESS_KEY = process.env.FALACIDADAO_S3_SECRET_ACCESS_KEY || "";
const GCS_BUCKET = process.env.FALACIDADAO_GCS_BUCKET || "";
const DATABASE_URL = process.env.DATABASE_URL || "";
const TOKEN_SECRET = process.env.FALACIDADAO_TOKEN_SECRET || "falacidadao-local-development-secret";
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const EMAIL_CONFIRMATION_TTL_MS = 15 * 60 * 1000;
const MAX_JSON_BODY_BYTES = Number(process.env.FALACIDADAO_MAX_JSON_BODY_BYTES || 16 * 1024 * 1024);
const MAX_ATTACHMENT_BYTES = Number(process.env.FALACIDADAO_MAX_ATTACHMENT_BYTES || 8 * 1024 * 1024);
const MAX_FIELD_MEDIA_BYTES = Number(process.env.FALACIDADAO_FIELD_MAX_MEDIA_BYTES || MAX_ATTACHMENT_BYTES);
let postgresPool = null;

const allowedAttachmentMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
  "application/pdf"
]);

const accessProfilePermissions = {
  commercial: ["ads:read", "ads:write", "metrics:commercial"],
  marketing: ["campaigns:write", "consents:read", "segments:read"],
  bi_management: ["dashboard:read", "reports:aggregate"],
  journalism: ["reports:read", "reports:write", "field:read", "field:write"],
  general_admin: ["*"]
};

function createId() {
  return crypto.randomUUID();
}

function base64Url(input) {
  return Buffer.from(input).toString("base64url");
}

function jsonResponse(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": corsOrigin(),
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Device-Key",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,OPTIONS"
  });
  response.end(JSON.stringify(payload));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (Buffer.byteLength(body, "utf8") > MAX_JSON_BODY_BYTES) {
        request.destroy();
        reject(new Error("Payload muito grande."));
      }
    });
    request.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("JSON invalido."));
      }
    });
  });
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(String(password), salt, 120000, 32, "sha256").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt] = String(storedHash).split(":");
  return crypto.timingSafeEqual(Buffer.from(hashPassword(password, salt)), Buffer.from(storedHash));
}

function emailConfirmationExpiresAt() {
  return new Date(Date.now() + EMAIL_CONFIRMATION_TTL_MS);
}

function emailConfirmationPayload(emailResult, expiresAt) {
  return {
    ...emailResult,
    expiresAt: expiresAt.toISOString(),
    expiresInSeconds: Math.floor(EMAIL_CONFIRMATION_TTL_MS / 1000)
  };
}

function usePostgres() {
  return Boolean(DATABASE_URL);
}

function getPostgresPool() {
  if (!postgresPool) {
    const { Pool } = require("pg");
    postgresPool = new Pool({ connectionString: DATABASE_URL });
  }
  return postgresPool;
}

async function pgQuery(sql, params = []) {
  return getPostgresPool().query(sql, params);
}

async function closeDatabase() {
  if (postgresPool) {
    await postgresPool.end();
    postgresPool = null;
  }
}

function signToken(payload) {
  const tokenPayload = {
    ...payload,
    exp: Date.now() + TOKEN_TTL_MS
  };
  const encodedPayload = base64Url(JSON.stringify(tokenPayload));
  const signature = crypto.createHmac("sha256", TOKEN_SECRET).update(encodedPayload).digest("base64url");
  return `${encodedPayload}.${signature}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [encodedPayload, signature] = token.split(".");
  const expectedSignature = crypto.createHmac("sha256", TOKEN_SECRET).update(encodedPayload).digest("base64url");
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) return null;
  const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  if (payload.exp < Date.now()) return null;
  return payload;
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function safeFileName(fileName) {
  return String(fileName || "anexo")
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120) || "anexo";
}

function extensionFromMimeType(mimeType) {
  return {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "application/pdf": ".pdf"
  }[mimeType] || "";
}

function attachmentKind(mimeType) {
  if (String(mimeType).startsWith("image/")) return "image";
  if (String(mimeType).startsWith("video/")) return "video";
  return "document";
}

function decodeAttachmentData(dataBase64) {
  const clean = String(dataBase64 || "").replace(/^data:[^;]+;base64,/, "");
  if (!clean || !/^[A-Za-z0-9+/=\r\n]+$/.test(clean)) {
    throw new Error("Arquivo invalido.");
  }
  return Buffer.from(clean, "base64");
}

function validateAttachmentInput({ fileName, mimeType, dataBase64 }) {
  const normalizedMimeType = String(mimeType || "").toLowerCase();
  if (!allowedAttachmentMimeTypes.has(normalizedMimeType)) {
    throw new Error("Tipo de arquivo nao permitido.");
  }
  const buffer = decodeAttachmentData(dataBase64);
  if (!buffer.length) {
    throw new Error("Arquivo vazio.");
  }
  if (buffer.length > MAX_ATTACHMENT_BYTES) {
    throw new Error("Arquivo excede o tamanho maximo permitido.");
  }
  return {
    originalName: safeFileName(fileName),
    mimeType: normalizedMimeType,
    sizeBytes: buffer.length,
    kind: attachmentKind(normalizedMimeType),
    buffer
  };
}

function s3EndpointUrl(objectKey) {
  const endpoint = new URL(S3_ENDPOINT);
  const normalizedKey = String(objectKey).split("/").map(encodeURIComponent).join("/");
  endpoint.pathname = `${endpoint.pathname.replace(/\/$/, "")}/${S3_BUCKET}/${normalizedKey}`;
  return endpoint;
}

function hmac(key, value, encoding) {
  return crypto.createHmac("sha256", key).update(value).digest(encoding);
}

function sha256(value, encoding = "hex") {
  return crypto.createHash("sha256").update(value).digest(encoding);
}

function s3SigningKey(dateStamp) {
  const kDate = hmac(`AWS4${S3_SECRET_ACCESS_KEY}`, dateStamp);
  const kRegion = hmac(kDate, S3_REGION);
  const kService = hmac(kRegion, "s3");
  return hmac(kService, "aws4_request");
}

function s3Authorization(method, objectKey, payloadHash, contentType = "") {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const endpoint = s3EndpointUrl(objectKey);
  const canonicalUri = endpoint.pathname.split("/").map((segment) => encodeURIComponent(decodeURIComponent(segment))).join("/");
  const canonicalHeaders = [
    `host:${endpoint.host}`,
    `x-amz-content-sha256:${payloadHash}`,
    `x-amz-date:${amzDate}`
  ].join("\n") + "\n";
  const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [
    method,
    canonicalUri,
    endpoint.searchParams.toString(),
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join("\n");
  const credentialScope = `${dateStamp}/${S3_REGION}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256(canonicalRequest)
  ].join("\n");
  const signature = hmac(s3SigningKey(dateStamp), stringToSign, "hex");
  const headers = {
    Authorization: `AWS4-HMAC-SHA256 Credential=${S3_ACCESS_KEY_ID}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate
  };
  if (contentType) headers["Content-Type"] = contentType;
  return { endpoint, headers };
}

function s3Request(method, objectKey, { body = null, contentType = "" } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body || Buffer.alloc(0);
    const payloadHash = sha256(payload);
    const { endpoint, headers } = s3Authorization(method, objectKey, payloadHash, contentType);
    const client = endpoint.protocol === "http:" ? http : https;
    const request = client.request(endpoint, {
      method,
      headers: {
        ...headers,
        "Content-Length": payload.length
      }
    }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        const responseBody = Buffer.concat(chunks);
        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve({ statusCode: response.statusCode, headers: response.headers, body: responseBody });
          return;
        }
        reject(new Error(`Storage S3 retornou HTTP ${response.statusCode}: ${responseBody.toString("utf8").slice(0, 200)}`));
      });
    });
    request.on("error", reject);
    if (payload.length) request.write(payload);
    request.end();
  });
}

function metadataAccessToken() {
  return new Promise((resolve, reject) => {
    const request = http.request("http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token", {
      method: "GET",
      headers: { "Metadata-Flavor": "Google" },
      timeout: 5000
    }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        const body = Buffer.concat(chunks).toString("utf8");
        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve(JSON.parse(body).access_token);
          return;
        }
        reject(new Error(`Metadata token retornou HTTP ${response.statusCode}: ${body.slice(0, 200)}`));
      });
    });
    request.on("error", reject);
    request.on("timeout", () => request.destroy(new Error("Timeout ao obter token do Google Cloud.")));
    request.end();
  });
}

function gcsRequest(method, objectKey, { body = null, contentType = "" } = {}) {
  return new Promise(async (resolve, reject) => {
    try {
      const accessToken = process.env.GOOGLE_CLOUD_ACCESS_TOKEN || await metadataAccessToken();
      const encodedBucket = encodeURIComponent(GCS_BUCKET);
      const encodedObject = encodeURIComponent(objectKey);
      const endpoint = method === "PUT"
        ? new URL(`https://storage.googleapis.com/upload/storage/v1/b/${encodedBucket}/o?uploadType=media&name=${encodedObject}`)
        : new URL(`https://storage.googleapis.com/storage/v1/b/${encodedBucket}/o/${encodedObject}?alt=media`);
      const payload = body || Buffer.alloc(0);
      const request = https.request(endpoint, {
        method: method === "PUT" ? "POST" : method,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          ...(contentType ? { "Content-Type": contentType } : {}),
          ...(payload.length ? { "Content-Length": payload.length } : {})
        }
      }, (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => {
          const responseBody = Buffer.concat(chunks);
          if (response.statusCode >= 200 && response.statusCode < 300) {
            resolve({ statusCode: response.statusCode, headers: response.headers, body: responseBody });
            return;
          }
          reject(new Error(`Google Cloud Storage retornou HTTP ${response.statusCode}: ${responseBody.toString("utf8").slice(0, 200)}`));
        });
      });
      request.on("error", reject);
      if (payload.length) request.write(payload);
      request.end();
    } catch (error) {
      reject(error);
    }
  });
}

function attachmentObjectKey(reportId, attachmentId, originalName, mimeType) {
  const extension = path.extname(originalName) || extensionFromMimeType(mimeType);
  return path.join("reports", String(reportId), `${attachmentId}${extension}`).replace(/\\/g, "/");
}

async function storeAttachmentObject(reportId, attachmentId, originalName, mimeType, buffer) {
  return storeObject(attachmentObjectKey(reportId, attachmentId, originalName, mimeType), mimeType, buffer);
}

async function storeObject(objectKey, mimeType, buffer) {
  if (STORAGE_PROVIDER === "s3") {
    await s3Request("PUT", objectKey, { body: buffer, contentType: mimeType });
    return { provider: "s3", storagePath: objectKey };
  }
  if (STORAGE_PROVIDER === "gcs") {
    await gcsRequest("PUT", objectKey, { body: buffer, contentType: mimeType });
    return { provider: "gcs", storagePath: objectKey };
  }

  const absolutePath = path.join(UPLOAD_DIR, objectKey);
  ensureDir(absolutePath);
  fs.writeFileSync(absolutePath, buffer);
  return { provider: "local", storagePath: objectKey };
}

function publicAttachment(row) {
  return {
    id: row.id,
    reportId: row.report_id || row.reportId,
    uploadedBy: row.uploaded_by || row.uploadedBy || null,
    originalName: row.original_name || row.originalName,
    mimeType: row.mime_type || row.mimeType,
    kind: row.kind,
    sizeBytes: Number(row.size_bytes || row.sizeBytes || 0),
    downloadUrl: `/reports/${encodeURIComponent(row.report_id || row.reportId)}/attachments/${encodeURIComponent(row.id)}`,
    createdAt: row.created_at || row.createdAt
  };
}

function binaryBufferResponse(response, buffer, mimeType, fileName) {
  response.writeHead(200, {
    "Content-Type": mimeType,
    "Content-Disposition": `inline; filename="${safeFileName(fileName)}"`,
    "Access-Control-Allow-Origin": corsOrigin(),
    "Vary": "Origin"
  });
  response.end(buffer);
}

async function attachmentBinary(row) {
  const provider = row.storage_provider || row.storageProvider || "local";
  const storagePath = row.storage_path || row.storagePath;
  if (provider === "s3") {
    return (await s3Request("GET", storagePath)).body;
  }
  if (provider === "gcs") {
    return (await gcsRequest("GET", storagePath)).body;
  }

  const filePath = path.join(UPLOAD_DIR, storagePath);
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath);
}

function defaultDb() {
  const now = new Date().toISOString();
  const positions = [
    ["splash", "Banner de abertura"],
    ["citizen_home", "Banner tela inicial"],
    ["signup_login", "Banner cadastro/login"],
    ["new_report", "Banner nova denuncia"],
    ["media_upload", "Banner envio de midia"],
    ["protocol_generated", "Banner protocolo gerado"],
    ["report_tracking", "Banner acompanhamento"]
  ].map(([screen, name]) => ({ id: createId(), screen, name, isActive: true, createdAt: now }));

  const adminUsers = [
    ["comercial@jornaldeuberaba.com.br", "Comercial JU", "commercial"],
    ["marketing@jornaldeuberaba.com.br", "Marketing JU", "marketing"],
    ["bi@jornaldeuberaba.com.br", "Gestao BI", "bi_management"],
    ["jornalismo@jornaldeuberaba.com.br", "Redacao JU", "journalism"],
    ["admin@jornaldeuberaba.com.br", "Administrador Geral", "general_admin"]
  ].map(([email, name, profile]) => ({
    id: createId(),
    email,
    name,
    profile,
    status: "active",
    passwordHash: hashPassword("1234"),
    createdAt: now
  }));
  const citizenUser = {
    id: createId(),
    email: "cidadao@exemplo.com",
    name: "Cidadao Demonstracao",
    profile: "citizen",
    status: "active",
    emailConfirmedAt: now,
    passwordHash: hashPassword("1234"),
    createdAt: now
  };
  const initialReport = {
    id: createId(),
    userId: citizenUser.id,
    protocol: "#FC-2026-0001",
    status: "Aguardando resposta",
    category: "Iluminacao publica",
    neighborhood: "Centro",
    description: "Poste apagado na Rua Artur Machado, proximo a praca central, deixando o trecho escuro durante a noite.",
    identityType: "identified",
    createdByName: citizenUser.name,
    createdAt: now,
    updatedAt: now
  };

  return {
    version: 1,
    accessProfiles: [
      { code: "commercial", name: "Comercial", permissions: accessProfilePermissions.commercial },
      { code: "marketing", name: "Marketing", permissions: accessProfilePermissions.marketing },
      { code: "bi_management", name: "BI/Gestao", permissions: accessProfilePermissions.bi_management },
      { code: "journalism", name: "Jornalismo", permissions: accessProfilePermissions.journalism },
      { code: "general_admin", name: "Administrador geral", permissions: accessProfilePermissions.general_admin }
    ],
    users: [
      ...adminUsers,
      citizenUser
    ],
    pendingEmailConfirmations: [],
    marketingConsents: [],
    advertisementPositions: positions,
    advertisements: [
      {
        id: createId(),
        advertiserName: "Jornal de Uberaba",
        campaignTitle: "Informacao de utilidade publica",
        imageUrl: "./assets/jornal-de-uberaba-logo.jpg",
        destinationUrl: "https://www.jornaldeuberaba.com.br/pagina/26/falacidadao",
        screen: "all_site",
        startsAt: "2026-01-01",
        endsAt: "2026-12-31",
        type: "institutional",
        status: "active",
        impressions: 0,
        clicks: 0,
        createdAt: now
      }
    ],
    advertisementImpressions: [],
    advertisementClicks: [],
    reports: [initialReport],
    reportAttachments: [],
    reportMessages: [
      { id: createId(), reportId: initialReport.id, userId: citizenUser.id, authorRole: "citizen", message: initialReport.description, createdAt: now }
    ]
  };
}

function loadDb() {
  ensureDir(DB_PATH);
  if (!fs.existsSync(DB_PATH)) {
    const db = defaultDb();
    saveDb(db);
    return db;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function saveDb(db) {
  ensureDir(DB_PATH);
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    profile: user.profile,
    status: user.status,
    emailConfirmedAt: user.emailConfirmedAt || null
  };
}

function hasPermission(user, permission) {
  const permissions = accessProfilePermissions[user?.profile] || [];
  return permissions.includes("*") || permissions.includes(permission);
}

function publicPgUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    profile: row.profile,
    status: row.status,
    emailConfirmedAt: row.email_confirmed_at || null
  };
}

function authUser(request, db) {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const payload = verifyToken(token);
  if (!payload) return null;
  return db.users.find((user) => user.id === payload.sub) || null;
}

function requireAuth(request, response, db) {
  const user = authUser(request, db);
  if (!user) {
    jsonResponse(response, 401, { error: "Nao autenticado." });
    return null;
  }
  return user;
}

function requireAdmin(request, response, db) {
  const user = requireAuth(request, response, db);
  if (!user) return null;
  if (user.profile === "citizen") {
    jsonResponse(response, 403, { error: "Perfil sem permissao administrativa." });
    return null;
  }
  return user;
}

function requirePermission(request, response, db, permission) {
  const user = requireAdmin(request, response, db);
  if (!user) return null;
  if (!hasPermission(user, permission)) {
    jsonResponse(response, 403, { error: "Perfil sem permissao para esta acao." });
    return null;
  }
  return user;
}

function activeAds(db, screen) {
  const today = new Date().toISOString().slice(0, 10);
  return db.advertisements.filter((ad) => {
    const screenMatches = ad.screen === "all_site" || ad.screen === screen;
    return screenMatches && ad.status === "active" && ad.startsAt <= today && today <= ad.endsAt;
  });
}

function pgAd(row) {
  return {
    id: row.id,
    advertiserName: row.advertiser_name,
    campaignTitle: row.campaign_title,
    imageUrl: row.image_url,
    destinationUrl: row.destination_url,
    screen: row.screen,
    startsAt: row.starts_at instanceof Date ? row.starts_at.toISOString().slice(0, 10) : String(row.starts_at).slice(0, 10),
    endsAt: row.ends_at instanceof Date ? row.ends_at.toISOString().slice(0, 10) : String(row.ends_at).slice(0, 10),
    type: row.type,
    status: row.status,
    impressions: Number(row.impressions || 0),
    clicks: Number(row.clicks || 0),
    createdBy: row.created_by || null,
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null
  };
}

function createProtocol() {
  const year = new Date().getFullYear();
  const sequence = String(crypto.randomInt(1, 1_000_000)).padStart(6, "0");
  return `#FC-${year}-${sequence}`;
}

function publicReport(row) {
  const identityType = row.identity_type || row.identityType || "identified";
  return {
    id: row.id,
    protocol: row.protocol,
    status: row.status,
    category: row.category,
    neighborhood: row.neighborhood,
    description: row.description || "",
    identityType,
    createdByName: identityType === "anonymous" ? null : row.created_by_name || row.createdByName || null,
    userId: row.user_id || row.userId || null,
    createdAt: row.created_at || row.createdAt || null,
    updatedAt: row.updated_at || row.updatedAt || null
  };
}

function publicReportMessage(row) {
  return {
    id: row.id,
    reportId: row.report_id || row.reportId,
    userId: row.user_id || row.userId || null,
    authorRole: row.author_role || row.authorRole,
    message: row.message,
    createdAt: row.created_at || row.createdAt
  };
}

function localArticleDraft(report) {
  const protocol = report.protocol || "protocolo nao informado";
  const category = report.category || "demanda publica";
  const neighborhood = report.neighborhood || "Uberaba";
  const description = report.description || "A denuncia encaminhada ao Fala Cidadao relata uma situacao que demanda verificacao jornalistica.";
  return {
    title: `${category} em ${neighborhood} sera apurada pelo Jornal de Uberaba`,
    subtitle: `Denuncia ${protocol} foi recebida pelo Fala Cidadao; identidade do denunciante sera preservada.`,
    paragraphs: [
      `O Jornal de Uberaba recebeu, por meio da plataforma Fala Cidadao, a denuncia registrada sob o protocolo ${protocol}, relacionada a ${category} em ${neighborhood}. A identidade do denunciante sera preservada durante todo o processo de apuracao.`,
      `De acordo com o relato encaminhado, ${description} A demanda sera analisada pela equipe responsavel, que buscara reunir informacoes complementares antes de eventual publicacao.`,
      "A apuracao devera observar os principios da etica jornalistica, da imparcialidade, do contraditorio e do direito de resposta. A parte mencionada podera apresentar esclarecimentos, documentos ou outras informacoes consideradas relevantes para a compreensao do caso.",
      "O Jornal de Uberaba acompanhara o andamento da situacao e podera atualizar a comunidade conforme novas informacoes forem confirmadas. O objetivo e tratar a denuncia com responsabilidade, equilibrio e compromisso com a veracidade dos fatos.",
      "Caso a reportagem seja publicada, o conteudo devera apresentar os elementos confirmados pela apuracao, sem divulgar dados pessoais do denunciante e preservando o interesse publico da informacao."
    ],
    provider: "local"
  };
}

function articlePrompt(report) {
  return [
    "Voce e um jornalista profissional do Jornal de Uberaba.",
    "Gere uma materia jornalistica em portugues do Brasil com titulo, subtitulo e 4 ou 5 paragrafos.",
    "Nao identifique o denunciante. Nao invente nomes, datas, autoridades ou respostas oficiais.",
    "Use linguagem jornalistica, imparcial, responsavel e clara.",
    "Retorne somente JSON neste formato: {\"title\":\"...\",\"subtitle\":\"...\",\"paragraphs\":[\"...\"],\"provider\":\"...\"}.",
    "",
    `Protocolo: ${report.protocol}`,
    `Categoria: ${report.category}`,
    `Bairro/local: ${report.neighborhood}`,
    `Status: ${report.status}`,
    `Descricao da denuncia: ${report.description || ""}`
  ].join("\n");
}

function parseArticleJson(text, provider) {
  const cleaned = String(text || "").replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleaned);
  return {
    title: String(parsed.title || "").trim(),
    subtitle: String(parsed.subtitle || "").trim(),
    paragraphs: Array.isArray(parsed.paragraphs) ? parsed.paragraphs.map((item) => String(item).trim()).filter(Boolean).slice(0, 5) : [],
    provider
  };
}

function isValidArticle(article) {
  return Boolean(article?.title && article?.subtitle && Array.isArray(article.paragraphs) && article.paragraphs.length >= 4);
}

async function generateArticleWithAi(report) {
  return (await requestAiArticle(articlePrompt(report))) || localArticleDraft(report);
}

// Tenta os provedores de IA configurados, em ordem. Retorna null se nenhum responder com JSON valido.
async function requestAiArticle(prompt) {
  try {
    if (process.env.OPENAI_API_KEY && typeof fetch === "function") {
      const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "Voce escreve materias jornalisticas responsaveis e retorna apenas JSON valido." },
            { role: "user", content: prompt }
          ]
        })
      });
      if (aiResponse.ok) {
        const body = await aiResponse.json();
        const article = parseArticleJson(body.choices?.[0]?.message?.content, "openai");
        if (isValidArticle(article)) return article;
      }
    }

    if (process.env.GEMINI_API_KEY && typeof fetch === "function") {
      const aiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-1.5-flash"}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      if (aiResponse.ok) {
        const body = await aiResponse.json();
        const article = parseArticleJson(body.candidates?.[0]?.content?.parts?.[0]?.text, "gemini");
        if (isValidArticle(article)) return article;
      }
    }

    if (process.env.ANTHROPIC_API_KEY && typeof fetch === "function") {
      const aiResponse = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest",
          max_tokens: 1800,
          messages: [{ role: "user", content: prompt }]
        })
      });
      if (aiResponse.ok) {
        const body = await aiResponse.json();
        const article = parseArticleJson(body.content?.[0]?.text, "anthropic");
        if (isValidArticle(article)) return article;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function auditLog(event, data) {
  console.log(JSON.stringify({ level: "info", audit: true, event, ...data, at: new Date().toISOString() }));
}

function fieldRouteContext(repo, requireFn) {
  return {
    repo,
    readBody,
    json: jsonResponse,
    requirePermission: requireFn,
    storeObject,
    readObject: attachmentBinary,
    sendBinary: binaryBufferResponse,
    generateDraft: requestAiArticle,
    maxMediaBytes: MAX_FIELD_MEDIA_BYTES,
    log: auditLog
  };
}

function canAccessReport(user, report) {
  return user?.profile !== "citizen" || report.user_id === user.id || report.userId === user.id;
}

async function createUniquePgProtocol() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const protocol = createProtocol();
    const existing = await pgQuery("SELECT id FROM api_reports WHERE protocol = $1", [protocol]);
    if (!existing.rows.length) return protocol;
  }
  throw new Error("Nao foi possivel gerar protocolo unico.");
}

async function authPgUser(request) {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const payload = verifyToken(token);
  if (!payload) return null;
  const result = await pgQuery("SELECT * FROM api_users WHERE id = $1", [payload.sub]);
  return result.rows[0] || null;
}

async function requirePgAuth(request, response) {
  const user = await authPgUser(request);
  if (!user) {
    jsonResponse(response, 401, { error: "Nao autenticado." });
    return null;
  }
  return user;
}

async function requirePgAdmin(request, response) {
  const user = await requirePgAuth(request, response);
  if (!user) return null;
  if (user.profile === "citizen") {
    jsonResponse(response, 403, { error: "Perfil sem permissao administrativa." });
    return null;
  }
  return user;
}

async function requirePgPermission(request, response, permission) {
  const user = await requirePgAdmin(request, response);
  if (!user) return null;
  if (!hasPermission(user, permission)) {
    jsonResponse(response, 403, { error: "Perfil sem permissao para esta acao." });
    return null;
  }
  return user;
}

async function routePostgres(request, response, url, pathName) {
  const fieldContext = fieldRouteContext(pgFieldRepository({ query: pgQuery }), requirePgPermission);
  if (await handleFieldRoutes(request, response, pathName, fieldContext)) return true;

  if (request.method === "GET" && pathName === "/health") {
    await pgQuery("SELECT 1");
    jsonResponse(response, 200, { status: "ok", db: "postgres", time: new Date().toISOString() });
    return true;
  }

  if (request.method === "POST" && pathName === "/auth/login") {
    const body = await readBody(request);
    const email = String(body.email || "").trim().toLowerCase();
    const result = await pgQuery("SELECT * FROM api_users WHERE lower(email) = $1", [email]);
    const user = result.rows[0];
    if (!user || user.status !== "active" || !verifyPassword(body.password || "", user.password_hash)) {
      jsonResponse(response, 401, { error: "Credenciais invalidas." });
      return true;
    }
    const token = signToken({ sub: user.id, profile: user.profile });
    jsonResponse(response, 200, { token, user: publicPgUser(user) });
    return true;
  }

  if (request.method === "POST" && pathName === "/auth/register") {
    const body = await readBody(request);
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !body.password || !body.fullName) {
      jsonResponse(response, 400, { error: "Nome, e-mail e senha sao obrigatorios." });
      return true;
    }
    const existing = await pgQuery("SELECT id FROM api_users WHERE lower(email) = $1", [email]);
    if (existing.rows.length) {
      jsonResponse(response, 409, { error: "E-mail ja cadastrado." });
      return true;
    }
    const userResult = await pgQuery(
      `INSERT INTO api_users (email, name, profile, status, password_hash)
       VALUES ($1, $2, 'citizen', 'pending', $3)
       RETURNING *`,
      [email, body.fullName, hashPassword(body.password)]
    );
    const code = String(crypto.randomInt(1000, 10000));
    const expiresAt = emailConfirmationExpiresAt();
    await pgQuery(
      `INSERT INTO api_email_confirmations (user_id, code_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [userResult.rows[0].id, hashPassword(code), expiresAt]
    );
    const emailResult = await sendEmailConfirmation({ to: email, code, name: body.fullName });
    const token = signToken({ sub: userResult.rows[0].id, profile: userResult.rows[0].profile });
    jsonResponse(response, 201, {
      user: publicPgUser(userResult.rows[0]),
      token,
      email: emailConfirmationPayload(emailResult, expiresAt)
    });
    return true;
  }

  if (request.method === "POST" && pathName === "/auth/email-confirmation/resend") {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    if (user.status === "active") {
      jsonResponse(response, 400, { error: "E-mail ja confirmado." });
      return true;
    }
    const code = String(crypto.randomInt(1000, 10000));
    const expiresAt = emailConfirmationExpiresAt();
    await pgQuery("DELETE FROM api_email_confirmations WHERE user_id = $1", [user.id]);
    await pgQuery(
      `INSERT INTO api_email_confirmations (user_id, code_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, hashPassword(code), expiresAt]
    );
    const emailResult = await sendEmailConfirmation({ to: user.email, code, name: user.name });
    jsonResponse(response, 200, {
      email: emailConfirmationPayload(emailResult, expiresAt)
    });
    return true;
  }

  if (request.method === "POST" && pathName === "/auth/email-confirmation/confirm") {
    const body = await readBody(request);
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const confirmationResult = await pgQuery(
      "SELECT * FROM api_email_confirmations WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1",
      [user.id]
    );
    const confirmation = confirmationResult.rows[0];
    if (!confirmation || new Date(confirmation.expires_at).getTime() < Date.now()) {
      jsonResponse(response, 400, { error: "Codigo expirado ou inexistente." });
      return true;
    }
    if (confirmation.attempts >= 5 || !verifyPassword(body.code || "", confirmation.code_hash)) {
      await pgQuery("UPDATE api_email_confirmations SET attempts = attempts + 1 WHERE id = $1", [confirmation.id]);
      jsonResponse(response, 400, { error: "Codigo invalido." });
      return true;
    }
    const userResult = await pgQuery(
      "UPDATE api_users SET status = 'active', email_confirmed_at = now(), updated_at = now() WHERE id = $1 RETURNING *",
      [user.id]
    );
    await pgQuery("DELETE FROM api_email_confirmations WHERE user_id = $1", [user.id]);
    jsonResponse(response, 200, { user: publicPgUser(userResult.rows[0]) });
    return true;
  }

  if (request.method === "GET" && pathName === "/users/me/marketing-consents") {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const result = await pgQuery(
      `SELECT * FROM api_marketing_consents WHERE user_id = $1 ORDER BY consented_at DESC LIMIT 1`,
      [user.id]
    );
    jsonResponse(response, 200, result.rows[0] || null);
    return true;
  }

  if (request.method === "PUT" && pathName === "/users/me/marketing-consents") {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const body = await readBody(request);
    const result = await pgQuery(
      `INSERT INTO api_marketing_consents
        (user_id, accepted_terms, accepted_privacy_policy, allow_email_communications,
         allow_whatsapp_messages, allow_report_updates, allow_campaigns_news_institutional, source)
       VALUES ($1, TRUE, TRUE, $2, $3, $4, $5, 'api')
       RETURNING *`,
      [
        user.id,
        Boolean(body.allowEmailCommunications),
        Boolean(body.allowWhatsappMessages),
        Boolean(body.allowReportUpdates),
        Boolean(body.allowCampaignsNewsInstitutional)
      ]
    );
    jsonResponse(response, 200, result.rows[0]);
    return true;
  }

  if (request.method === "POST" && pathName === "/reports") {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const body = await readBody(request);
    const category = String(body.category || "").trim();
    const neighborhood = String(body.neighborhood || "").trim();
    const description = String(body.description || "").trim();
    const identityType = body.identityType === "anonymous" ? "anonymous" : "identified";

    if (!category || !neighborhood || !description) {
      jsonResponse(response, 400, { error: "Categoria, bairro/local e descricao sao obrigatorios." });
      return true;
    }

    const protocol = await createUniquePgProtocol();
    const result = await pgQuery(
      `INSERT INTO api_reports
        (protocol, status, category, neighborhood, description, identity_type, created_by_name, user_id)
       VALUES ($1, 'Aguardando resposta', $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [protocol, category, neighborhood, description, identityType, user.name, user.id]
    );

    await pgQuery(
      `INSERT INTO api_report_messages (report_id, user_id, author_role, message)
       VALUES ($1, $2, 'citizen', $3)`,
      [result.rows[0].id, user.id, description]
    );

    jsonResponse(response, 201, publicReport(result.rows[0]));
    return true;
  }

  if (request.method === "GET" && pathName === "/reports/my") {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const result = await pgQuery(
      `SELECT * FROM api_reports WHERE user_id = $1 ORDER BY created_at DESC`,
      [user.id]
    );
    jsonResponse(response, 200, result.rows.map(publicReport));
    return true;
  }

  const reportAttachmentDownloadMatch = pathName.match(/^\/reports\/([^/]+)\/attachments\/([^/]+)$/);
  if (request.method === "GET" && reportAttachmentDownloadMatch) {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const identifier = decodeURIComponent(reportAttachmentDownloadMatch[1]);
    const attachmentId = decodeURIComponent(reportAttachmentDownloadMatch[2]);
    const result = await pgQuery(
      `SELECT a.*, r.user_id
       FROM api_report_attachments a
       JOIN api_reports r ON r.id = a.report_id
       WHERE (r.id::text = $1 OR r.protocol = $1) AND a.id::text = $2`,
      [identifier, attachmentId]
    );
    const attachment = result.rows[0];
    if (!attachment) {
      jsonResponse(response, 404, { error: "Anexo nao encontrado." });
      return true;
    }
    if (!canAccessReport(user, attachment)) {
      jsonResponse(response, 403, { error: "Sem permissao para acessar este anexo." });
      return true;
    }
    const fileBuffer = await attachmentBinary(attachment);
    if (!fileBuffer) {
      jsonResponse(response, 404, { error: "Arquivo do anexo nao encontrado." });
      return true;
    }
    binaryBufferResponse(response, fileBuffer, attachment.mime_type, attachment.original_name);
    return true;
  }

  const reportAttachmentsMatch = pathName.match(/^\/reports\/([^/]+)\/attachments$/);
  if (reportAttachmentsMatch) {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const identifier = decodeURIComponent(reportAttachmentsMatch[1]);
    const reportResult = await pgQuery(
      "SELECT * FROM api_reports WHERE id::text = $1 OR protocol = $1",
      [identifier]
    );
    const report = reportResult.rows[0];
    if (!report) {
      jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
      return true;
    }
    if (!canAccessReport(user, report)) {
      jsonResponse(response, 403, { error: "Sem permissao para acessar esta denuncia." });
      return true;
    }

    if (request.method === "GET") {
      const attachments = await pgQuery(
        "SELECT * FROM api_report_attachments WHERE report_id = $1 ORDER BY created_at ASC",
        [report.id]
      );
      jsonResponse(response, 200, attachments.rows.map(publicAttachment));
      return true;
    }

    if (request.method === "POST") {
      const countResult = await pgQuery(
        "SELECT COUNT(*)::int AS total FROM api_report_attachments WHERE report_id = $1",
        [report.id]
      );
      if (Number(countResult.rows[0].total) >= 7) {
        jsonResponse(response, 400, { error: "Limite de 7 anexos por denuncia atingido." });
        return true;
      }

      const body = await readBody(request);
      let attachmentInput;
      try {
        attachmentInput = validateAttachmentInput(body);
      } catch (error) {
        jsonResponse(response, 400, { error: error.message });
        return true;
      }

      const attachmentId = createId();
      const stored = await storeAttachmentObject(
        report.id,
        attachmentId,
        attachmentInput.originalName,
        attachmentInput.mimeType,
        attachmentInput.buffer
      );
      const inserted = await pgQuery(
        `INSERT INTO api_report_attachments
          (id, report_id, uploaded_by, original_name, mime_type, kind, size_bytes, storage_path, storage_provider)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          attachmentId,
          report.id,
          user.id,
          attachmentInput.originalName,
          attachmentInput.mimeType,
          attachmentInput.kind,
          attachmentInput.sizeBytes,
          stored.storagePath,
          stored.provider
        ]
      );
      await pgQuery("UPDATE api_reports SET updated_at = now() WHERE id = $1", [report.id]);
      jsonResponse(response, 201, publicAttachment(inserted.rows[0]));
      return true;
    }
  }

  const reportMessagesMatch = pathName.match(/^\/reports\/([^/]+)\/messages$/);
  if (reportMessagesMatch) {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const identifier = decodeURIComponent(reportMessagesMatch[1]);
    const reportResult = await pgQuery(
      "SELECT * FROM api_reports WHERE id::text = $1 OR protocol = $1",
      [identifier]
    );
    const report = reportResult.rows[0];
    if (!report) {
      jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
      return true;
    }
    if (!canAccessReport(user, report)) {
      jsonResponse(response, 403, { error: "Sem permissao para acessar esta denuncia." });
      return true;
    }

    if (request.method === "GET") {
      const messages = await pgQuery(
        "SELECT * FROM api_report_messages WHERE report_id = $1 ORDER BY created_at ASC",
        [report.id]
      );
      jsonResponse(response, 200, messages.rows.map(publicReportMessage));
      return true;
    }

    if (request.method === "POST") {
      const body = await readBody(request);
      const message = String(body.message || body.text || "").trim();
      if (!message) {
        jsonResponse(response, 400, { error: "Mensagem e obrigatoria." });
        return true;
      }
      const authorRole = user.profile === "citizen" ? "citizen" : "admin";
      const inserted = await pgQuery(
        `INSERT INTO api_report_messages (report_id, user_id, author_role, message)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [report.id, user.id, authorRole, message]
      );
      await pgQuery("UPDATE api_reports SET updated_at = now() WHERE id = $1", [report.id]);
      jsonResponse(response, 201, publicReportMessage(inserted.rows[0]));
      return true;
    }
  }

  const reportDetailMatch = pathName.match(/^\/reports\/([^/]+)$/);
  if (request.method === "GET" && reportDetailMatch) {
    const user = await requirePgAuth(request, response);
    if (!user) return true;
    const identifier = decodeURIComponent(reportDetailMatch[1]);
    const result = await pgQuery("SELECT * FROM api_reports WHERE id::text = $1 OR protocol = $1", [identifier]);
    const report = result.rows[0];
    if (!report) {
      jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
      return true;
    }
    if (!canAccessReport(user, report)) {
      jsonResponse(response, 403, { error: "Sem permissao para acessar esta denuncia." });
      return true;
    }
    jsonResponse(response, 200, publicReport(report));
    return true;
  }

  if (request.method === "GET" && pathName === "/admin/reports") {
    if (!await requirePgPermission(request, response, "reports:read")) return true;
    const result = await pgQuery("SELECT * FROM api_reports ORDER BY created_at DESC");
    jsonResponse(response, 200, result.rows.map(publicReport));
    return true;
  }

  const adminReportArticleMatch = pathName.match(/^\/admin\/reports\/([^/]+)\/generate-article$/);
  if (request.method === "POST" && adminReportArticleMatch) {
    if (!await requirePgPermission(request, response, "reports:write")) return true;
    const identifier = decodeURIComponent(adminReportArticleMatch[1]);
    const result = await pgQuery("SELECT * FROM api_reports WHERE id::text = $1 OR protocol = $1", [identifier]);
    const report = result.rows[0];
    if (!report) {
      jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
      return true;
    }
    const article = await generateArticleWithAi(publicReport(report));
    await pgQuery(
      `INSERT INTO api_report_messages (report_id, user_id, author_role, message)
       VALUES ($1, NULL, 'admin', $2)`,
      [report.id, `Materia gerada por IA:\n${article.title}\n${article.subtitle}\n\n${article.paragraphs.join("\n\n")}`]
    );
    await pgQuery("UPDATE api_reports SET updated_at = now() WHERE id = $1", [report.id]);
    jsonResponse(response, 200, { article });
    return true;
  }

  const adminReportStatusMatch = pathName.match(/^\/admin\/reports\/([^/]+)\/status$/);
  if (request.method === "PATCH" && adminReportStatusMatch) {
    const user = await requirePgPermission(request, response, "reports:write");
    if (!user) return true;
    const body = await readBody(request);
    const status = String(body.status || "").trim();
    const answer = String(body.answer || body.message || "").trim();
    if (!status) {
      jsonResponse(response, 400, { error: "Status e obrigatorio." });
      return true;
    }
    const identifier = decodeURIComponent(adminReportStatusMatch[1]);
    const result = await pgQuery(
      `UPDATE api_reports
       SET status = $2, updated_at = now()
       WHERE id::text = $1 OR protocol = $1
       RETURNING *`,
      [identifier, status]
    );
    if (!result.rows.length) {
      jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
      return true;
    }
    if (answer) {
      await pgQuery(
        `INSERT INTO api_report_messages (report_id, user_id, author_role, message)
         VALUES ($1, $2, 'admin', $3)`,
        [result.rows[0].id, user.id, answer]
      );
    }
    jsonResponse(response, 200, publicReport(result.rows[0]));
    return true;
  }

  if (request.method === "GET" && pathName === "/advertisements/serve") {
    const screen = url.searchParams.get("screen") || "citizen_home";
    const result = await pgQuery(
      `SELECT * FROM api_advertisements
       WHERE status = 'active'
         AND (screen = 'all_site' OR screen = $1)
         AND starts_at <= CURRENT_DATE
         AND CURRENT_DATE <= ends_at
       ORDER BY created_at ASC
       LIMIT 1`,
      [screen]
    );
    jsonResponse(response, 200, result.rows[0] ? pgAd(result.rows[0]) : null);
    return true;
  }

  const impressionMatch = pathName.match(/^\/advertisements\/([^/]+)\/impressions$/);
  if (request.method === "POST" && impressionMatch) {
    const body = await readBody(request);
    const ad = await pgQuery("SELECT id FROM api_advertisements WHERE id = $1", [impressionMatch[1]]);
    if (!ad.rows.length) {
      jsonResponse(response, 404, { error: "Anuncio nao encontrado." });
      return true;
    }
    if (body.eventKey) {
      const inserted = await pgQuery(
        `INSERT INTO api_advertisement_impressions (advertisement_id, event_key)
         VALUES ($1, $2)
         ON CONFLICT (event_key) DO NOTHING
         RETURNING id`,
        [impressionMatch[1], body.eventKey]
      );
      if (!inserted.rows.length) {
        jsonResponse(response, 202, { duplicated: true });
        return true;
      }
    } else {
      await pgQuery("INSERT INTO api_advertisement_impressions (advertisement_id) VALUES ($1)", [impressionMatch[1]]);
    }
    await pgQuery("UPDATE api_advertisements SET impressions = impressions + 1, updated_at = now() WHERE id = $1", [impressionMatch[1]]);
    jsonResponse(response, 202, { accepted: true });
    return true;
  }

  const clickMatch = pathName.match(/^\/advertisements\/([^/]+)\/clicks$/);
  if (request.method === "POST" && clickMatch) {
    const body = await readBody(request);
    const ad = await pgQuery("SELECT id FROM api_advertisements WHERE id = $1", [clickMatch[1]]);
    if (!ad.rows.length) {
      jsonResponse(response, 404, { error: "Anuncio nao encontrado." });
      return true;
    }
    if (body.eventKey) {
      const inserted = await pgQuery(
        `INSERT INTO api_advertisement_clicks (advertisement_id, event_key)
         VALUES ($1, $2)
         ON CONFLICT (event_key) DO NOTHING
         RETURNING id`,
        [clickMatch[1], body.eventKey]
      );
      if (!inserted.rows.length) {
        jsonResponse(response, 202, { duplicated: true });
        return true;
      }
    } else {
      await pgQuery("INSERT INTO api_advertisement_clicks (advertisement_id) VALUES ($1)", [clickMatch[1]]);
    }
    await pgQuery("UPDATE api_advertisements SET clicks = clicks + 1, updated_at = now() WHERE id = $1", [clickMatch[1]]);
    jsonResponse(response, 202, { accepted: true });
    return true;
  }

  if (request.method === "GET" && pathName === "/admin/advertisements") {
    if (!await requirePgPermission(request, response, "ads:read")) return true;
    const result = await pgQuery("SELECT * FROM api_advertisements ORDER BY created_at DESC");
    jsonResponse(response, 200, result.rows.map(pgAd));
    return true;
  }

  if (request.method === "POST" && pathName === "/admin/advertisements") {
    const user = await requirePgPermission(request, response, "ads:write");
    if (!user) return true;
    const body = await readBody(request);
    if (!body.advertiserName || !body.campaignTitle || !body.imageUrl || !body.startsAt || !body.endsAt) {
      jsonResponse(response, 400, { error: "Dados obrigatorios do anuncio ausentes." });
      return true;
    }
    if (body.endsAt < body.startsAt) {
      jsonResponse(response, 400, { error: "Data final nao pode ser anterior a inicial." });
      return true;
    }
    const result = await pgQuery(
      `INSERT INTO api_advertisements
        (advertiser_name, campaign_title, image_url, destination_url, screen, starts_at, ends_at, type, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        body.advertiserName,
        body.campaignTitle,
        body.imageUrl,
        body.destinationUrl || "#",
        body.screen || "all_site",
        body.startsAt,
        body.endsAt,
        body.type || "rotating_banner",
        body.status || "paused",
        user.id
      ]
    );
    jsonResponse(response, 201, pgAd(result.rows[0]));
    return true;
  }

  const adminAdMatch = pathName.match(/^\/admin\/advertisements\/([^/]+)$/);
  if (request.method === "PATCH" && adminAdMatch) {
    if (!await requirePgPermission(request, response, "ads:write")) return true;
    const body = await readBody(request);
    const current = await pgQuery("SELECT * FROM api_advertisements WHERE id = $1", [adminAdMatch[1]]);
    if (!current.rows.length) {
      jsonResponse(response, 404, { error: "Anuncio nao encontrado." });
      return true;
    }
    const next = { ...pgAd(current.rows[0]), ...body };
    if (next.endsAt < next.startsAt) {
      jsonResponse(response, 400, { error: "Data final nao pode ser anterior a inicial." });
      return true;
    }
    const result = await pgQuery(
      `UPDATE api_advertisements
       SET advertiser_name = $2, campaign_title = $3, image_url = $4, destination_url = $5,
           screen = $6, starts_at = $7, ends_at = $8, type = $9, status = $10, updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [adminAdMatch[1], next.advertiserName, next.campaignTitle, next.imageUrl, next.destinationUrl, next.screen, next.startsAt, next.endsAt, next.type, next.status]
    );
    jsonResponse(response, 200, pgAd(result.rows[0]));
    return true;
  }

  if (request.method === "GET" && pathName === "/admin/dashboard/summary") {
    if (!await requirePgPermission(request, response, "dashboard:read")) return true;
    const result = await pgQuery(
      `SELECT
        (SELECT COUNT(*)::int FROM api_users) AS registered_users,
        (SELECT COUNT(*)::int FROM api_advertisements) AS advertisements,
        (SELECT COUNT(*)::int FROM api_advertisement_impressions) AS advertisement_impressions,
        (SELECT COUNT(*)::int FROM api_advertisement_clicks) AS advertisement_clicks,
        (SELECT COUNT(*)::int FROM api_reports) AS reports`
    );
    jsonResponse(response, 200, {
      registeredUsers: result.rows[0].registered_users,
      advertisements: result.rows[0].advertisements,
      advertisementImpressions: result.rows[0].advertisement_impressions,
      advertisementClicks: result.rows[0].advertisement_clicks,
      reports: result.rows[0].reports
    });
    return true;
  }

  return false;
}

async function route(request, response) {
  if (request.method === "OPTIONS") {
    jsonResponse(response, 204, {});
    return;
  }

  const db = loadDb();
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  const pathName = url.pathname;

  try {
    if (usePostgres()) {
      const handled = await routePostgres(request, response, url, pathName);
      if (handled) return;
      jsonResponse(response, 404, { error: "Rota nao encontrada." });
      return;
    }

    if (request.method === "GET" && pathName === "/health") {
      jsonResponse(response, 200, { status: "ok", db: fs.existsSync(DB_PATH), time: new Date().toISOString() });
      return;
    }

    const fieldContext = fieldRouteContext(
      jsonFieldRepository({ loadDb, saveDb }),
      async (req, res, permission) => requirePermission(req, res, loadDb(), permission)
    );
    if (await handleFieldRoutes(request, response, pathName, fieldContext)) return;

    if (request.method === "POST" && pathName === "/auth/login") {
      const body = await readBody(request);
      const email = String(body.email || "").trim().toLowerCase();
      const user = db.users.find((item) => item.email.toLowerCase() === email);
      if (!user || user.status !== "active" || !verifyPassword(body.password || "", user.passwordHash)) {
        jsonResponse(response, 401, { error: "Credenciais invalidas." });
        return;
      }
      const token = signToken({ sub: user.id, profile: user.profile });
      jsonResponse(response, 200, { token, user: publicUser(user) });
      return;
    }

    if (request.method === "POST" && pathName === "/auth/register") {
      const body = await readBody(request);
      const email = String(body.email || "").trim().toLowerCase();
      if (!email || !body.password || !body.fullName) {
        jsonResponse(response, 400, { error: "Nome, e-mail e senha sao obrigatorios." });
        return;
      }
      if (db.users.some((user) => user.email.toLowerCase() === email)) {
        jsonResponse(response, 409, { error: "E-mail ja cadastrado." });
        return;
      }
      const user = {
        id: createId(),
        email,
        name: body.fullName,
        profile: "citizen",
        status: "pending",
        passwordHash: hashPassword(body.password),
        createdAt: new Date().toISOString()
      };
      const code = String(crypto.randomInt(1000, 10000));
      const expiresAt = emailConfirmationExpiresAt();
      db.users.push(user);
      db.pendingEmailConfirmations.push({
        userId: user.id,
        codeHash: hashPassword(code),
        attempts: 0,
        expiresAt: expiresAt.toISOString(),
        createdAt: new Date().toISOString()
      });
      saveDb(db);
      const emailResult = await sendEmailConfirmation({ to: email, code, name: body.fullName });
      const token = signToken({ sub: user.id, profile: user.profile });
      jsonResponse(response, 201, {
        user: publicUser(user),
        token,
        email: emailConfirmationPayload(emailResult, expiresAt)
      });
      return;
    }

    if (request.method === "POST" && pathName === "/auth/email-confirmation/resend") {
      const user = requireAuth(request, response, db);
      if (!user) return;
      if (user.status === "active") {
        jsonResponse(response, 400, { error: "E-mail ja confirmado." });
        return;
      }
      const code = String(crypto.randomInt(1000, 10000));
      const expiresAt = emailConfirmationExpiresAt();
      db.pendingEmailConfirmations = (db.pendingEmailConfirmations || []).filter((item) => item.userId !== user.id);
      db.pendingEmailConfirmations.push({
        userId: user.id,
        codeHash: hashPassword(code),
        attempts: 0,
        expiresAt: expiresAt.toISOString(),
        createdAt: new Date().toISOString()
      });
      saveDb(db);
      const emailResult = await sendEmailConfirmation({ to: user.email, code, name: user.name });
      jsonResponse(response, 200, {
        email: emailConfirmationPayload(emailResult, expiresAt)
      });
      return;
    }

    if (request.method === "POST" && pathName === "/auth/email-confirmation/confirm") {
      const body = await readBody(request);
      const user = requireAuth(request, response, db);
      if (!user) return;
      const confirmation = db.pendingEmailConfirmations.find((item) => item.userId === user.id);
      if (!confirmation || confirmation.expiresAt < new Date().toISOString()) {
        jsonResponse(response, 400, { error: "Codigo expirado ou inexistente." });
        return;
      }
      confirmation.attempts += 1;
      if (confirmation.attempts > 5 || !verifyPassword(body.code || "", confirmation.codeHash)) {
        saveDb(db);
        jsonResponse(response, 400, { error: "Codigo invalido." });
        return;
      }
      user.status = "active";
      user.emailConfirmedAt = new Date().toISOString();
      db.pendingEmailConfirmations = db.pendingEmailConfirmations.filter((item) => item.userId !== user.id);
      saveDb(db);
      jsonResponse(response, 200, { user: publicUser(user) });
      return;
    }

    if (request.method === "GET" && pathName === "/users/me/marketing-consents") {
      const user = requireAuth(request, response, db);
      if (!user) return;
      const consent = db.marketingConsents.findLast?.((item) => item.userId === user.id)
        || [...db.marketingConsents].reverse().find((item) => item.userId === user.id)
        || null;
      jsonResponse(response, 200, consent);
      return;
    }

    if (request.method === "PUT" && pathName === "/users/me/marketing-consents") {
      const user = requireAuth(request, response, db);
      if (!user) return;
      const body = await readBody(request);
      const consent = {
        id: createId(),
        userId: user.id,
        acceptedTerms: true,
        acceptedPrivacyPolicy: true,
        allowEmailCommunications: Boolean(body.allowEmailCommunications),
        allowWhatsappMessages: Boolean(body.allowWhatsappMessages),
        allowReportUpdates: Boolean(body.allowReportUpdates),
        allowCampaignsNewsInstitutional: Boolean(body.allowCampaignsNewsInstitutional),
        source: "api",
        consentedAt: new Date().toISOString()
      };
      db.marketingConsents.push(consent);
      saveDb(db);
      jsonResponse(response, 200, consent);
      return;
    }

    if (request.method === "POST" && pathName === "/reports") {
      const user = requireAuth(request, response, db);
      if (!user) return;
      const body = await readBody(request);
      const category = String(body.category || "").trim();
      const neighborhood = String(body.neighborhood || "").trim();
      const description = String(body.description || "").trim();
      const identityType = body.identityType === "anonymous" ? "anonymous" : "identified";

      if (!category || !neighborhood || !description) {
        jsonResponse(response, 400, { error: "Categoria, bairro/local e descricao sao obrigatorios." });
        return;
      }

      let protocol = createProtocol();
      while (db.reports.some((report) => report.protocol === protocol)) {
        protocol = createProtocol();
      }
      const report = {
        id: createId(),
        userId: user.id,
        protocol,
        status: "Aguardando resposta",
        category,
        neighborhood,
        description,
        identityType,
        createdByName: user.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.reports.push(report);
      db.reportMessages ||= [];
      db.reportMessages.push({
        id: createId(),
        reportId: report.id,
        userId: user.id,
        authorRole: "citizen",
        message: description,
        createdAt: new Date().toISOString()
      });
      saveDb(db);
      jsonResponse(response, 201, publicReport(report));
      return;
    }

    if (request.method === "GET" && pathName === "/reports/my") {
      const user = requireAuth(request, response, db);
      if (!user) return;
      const reports = db.reports
        .filter((report) => report.userId === user.id)
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      jsonResponse(response, 200, reports.map(publicReport));
      return;
    }

    const reportAttachmentDownloadMatch = pathName.match(/^\/reports\/([^/]+)\/attachments\/([^/]+)$/);
    if (request.method === "GET" && reportAttachmentDownloadMatch) {
      const user = requireAuth(request, response, db);
      if (!user) return;
      const identifier = decodeURIComponent(reportAttachmentDownloadMatch[1]);
      const attachmentId = decodeURIComponent(reportAttachmentDownloadMatch[2]);
      const report = db.reports.find((item) => item.id === identifier || item.protocol === identifier);
      db.reportAttachments ||= [];
      const attachment = db.reportAttachments.find((item) => item.id === attachmentId && item.reportId === report?.id);
      if (!report || !attachment) {
        jsonResponse(response, 404, { error: "Anexo nao encontrado." });
        return;
      }
      if (!canAccessReport(user, report)) {
        jsonResponse(response, 403, { error: "Sem permissao para acessar este anexo." });
        return;
      }
      const fileBuffer = await attachmentBinary(attachment);
      if (!fileBuffer) {
        jsonResponse(response, 404, { error: "Arquivo do anexo nao encontrado." });
        return;
      }
      binaryBufferResponse(response, fileBuffer, attachment.mimeType, attachment.originalName);
      return;
    }

    const reportAttachmentsMatch = pathName.match(/^\/reports\/([^/]+)\/attachments$/);
    if (reportAttachmentsMatch) {
      const user = requireAuth(request, response, db);
      if (!user) return;
      const identifier = decodeURIComponent(reportAttachmentsMatch[1]);
      const report = db.reports.find((item) => item.id === identifier || item.protocol === identifier);
      if (!report) {
        jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
        return;
      }
      if (!canAccessReport(user, report)) {
        jsonResponse(response, 403, { error: "Sem permissao para acessar esta denuncia." });
        return;
      }
      db.reportAttachments ||= [];

      if (request.method === "GET") {
        const attachments = db.reportAttachments
          .filter((attachment) => attachment.reportId === report.id)
          .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
        jsonResponse(response, 200, attachments.map(publicAttachment));
        return;
      }

      if (request.method === "POST") {
        const currentCount = db.reportAttachments.filter((attachment) => attachment.reportId === report.id).length;
        if (currentCount >= 7) {
          jsonResponse(response, 400, { error: "Limite de 7 anexos por denuncia atingido." });
          return;
        }

        const body = await readBody(request);
        let attachmentInput;
        try {
          attachmentInput = validateAttachmentInput(body);
        } catch (error) {
          jsonResponse(response, 400, { error: error.message });
          return;
        }

        const attachmentId = createId();
        const stored = await storeAttachmentObject(
          report.id,
          attachmentId,
          attachmentInput.originalName,
          attachmentInput.mimeType,
          attachmentInput.buffer
        );
        const attachment = {
          id: attachmentId,
          reportId: report.id,
          uploadedBy: user.id,
          originalName: attachmentInput.originalName,
          mimeType: attachmentInput.mimeType,
          kind: attachmentInput.kind,
          sizeBytes: attachmentInput.sizeBytes,
          storagePath: stored.storagePath,
          storageProvider: stored.provider,
          createdAt: new Date().toISOString()
        };
        db.reportAttachments.push(attachment);
        report.updatedAt = new Date().toISOString();
        saveDb(db);
        jsonResponse(response, 201, publicAttachment(attachment));
        return;
      }
    }

    const reportMessagesMatch = pathName.match(/^\/reports\/([^/]+)\/messages$/);
    if (reportMessagesMatch) {
      const user = requireAuth(request, response, db);
      if (!user) return;
      const identifier = decodeURIComponent(reportMessagesMatch[1]);
      const report = db.reports.find((item) => item.id === identifier || item.protocol === identifier);
      if (!report) {
        jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
        return;
      }
      if (!canAccessReport(user, report)) {
        jsonResponse(response, 403, { error: "Sem permissao para acessar esta denuncia." });
        return;
      }
      db.reportMessages ||= [];

      if (request.method === "GET") {
        const messages = db.reportMessages
          .filter((message) => message.reportId === report.id)
          .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
        jsonResponse(response, 200, messages.map(publicReportMessage));
        return;
      }

      if (request.method === "POST") {
        const body = await readBody(request);
        const messageText = String(body.message || body.text || "").trim();
        if (!messageText) {
          jsonResponse(response, 400, { error: "Mensagem e obrigatoria." });
          return;
        }
        const message = {
          id: createId(),
          reportId: report.id,
          userId: user.id,
          authorRole: user.profile === "citizen" ? "citizen" : "admin",
          message: messageText,
          createdAt: new Date().toISOString()
        };
        db.reportMessages.push(message);
        report.updatedAt = new Date().toISOString();
        saveDb(db);
        jsonResponse(response, 201, publicReportMessage(message));
        return;
      }
    }

    const reportDetailMatch = pathName.match(/^\/reports\/([^/]+)$/);
    if (request.method === "GET" && reportDetailMatch) {
      const user = requireAuth(request, response, db);
      if (!user) return;
      const identifier = decodeURIComponent(reportDetailMatch[1]);
      const report = db.reports.find((item) => item.id === identifier || item.protocol === identifier);
      if (!report) {
        jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
        return;
      }
      if (!canAccessReport(user, report)) {
        jsonResponse(response, 403, { error: "Sem permissao para acessar esta denuncia." });
        return;
      }
      jsonResponse(response, 200, publicReport(report));
      return;
    }

    if (request.method === "GET" && pathName === "/admin/reports") {
      if (!requirePermission(request, response, db, "reports:read")) return;
      jsonResponse(response, 200, db.reports.map(publicReport));
      return;
    }

    const adminReportArticleMatch = pathName.match(/^\/admin\/reports\/([^/]+)\/generate-article$/);
    if (request.method === "POST" && adminReportArticleMatch) {
      if (!requirePermission(request, response, db, "reports:write")) return;
      const identifier = decodeURIComponent(adminReportArticleMatch[1]);
      const report = db.reports.find((item) => item.id === identifier || item.protocol === identifier);
      if (!report) {
        jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
        return;
      }
      const article = await generateArticleWithAi(publicReport(report));
      db.reportMessages ||= [];
      db.reportMessages.push({
        id: createId(),
        reportId: report.id,
        userId: null,
        authorRole: "admin",
        message: `Materia gerada por IA:\n${article.title}\n${article.subtitle}\n\n${article.paragraphs.join("\n\n")}`,
        createdAt: new Date().toISOString()
      });
      report.updatedAt = new Date().toISOString();
      saveDb(db);
      jsonResponse(response, 200, { article });
      return;
    }

    const adminReportStatusMatch = pathName.match(/^\/admin\/reports\/([^/]+)\/status$/);
    if (request.method === "PATCH" && adminReportStatusMatch) {
      const user = requirePermission(request, response, db, "reports:write");
      if (!user) return;
      const body = await readBody(request);
      const status = String(body.status || "").trim();
      const answer = String(body.answer || body.message || "").trim();
      if (!status) {
        jsonResponse(response, 400, { error: "Status e obrigatorio." });
        return;
      }
      const identifier = decodeURIComponent(adminReportStatusMatch[1]);
      const report = db.reports.find((item) => item.id === identifier || item.protocol === identifier);
      if (!report) {
        jsonResponse(response, 404, { error: "Denuncia nao encontrada." });
        return;
      }
      report.status = status;
      report.updatedAt = new Date().toISOString();
      db.reportMessages ||= [];
      if (answer) {
        db.reportMessages.push({
          id: createId(),
          reportId: report.id,
          userId: user.id,
          authorRole: "admin",
          message: answer,
          createdAt: new Date().toISOString()
        });
      }
      saveDb(db);
      jsonResponse(response, 200, publicReport(report));
      return;
    }

    if (request.method === "GET" && pathName === "/advertisements/serve") {
      const screen = url.searchParams.get("screen") || "citizen_home";
      const ads = activeAds(db, screen);
      jsonResponse(response, 200, ads[0] || null);
      return;
    }

    const impressionMatch = pathName.match(/^\/advertisements\/([^/]+)\/impressions$/);
    if (request.method === "POST" && impressionMatch) {
      const body = await readBody(request);
      const ad = db.advertisements.find((item) => item.id === impressionMatch[1]);
      if (!ad) {
        jsonResponse(response, 404, { error: "Anuncio nao encontrado." });
        return;
      }
      if (body.eventKey && db.advertisementImpressions.some((event) => event.eventKey === body.eventKey)) {
        jsonResponse(response, 202, { duplicated: true });
        return;
      }
      ad.impressions += 1;
      db.advertisementImpressions.push({ id: createId(), advertisementId: ad.id, eventKey: body.eventKey || null, occurredAt: new Date().toISOString() });
      saveDb(db);
      jsonResponse(response, 202, { accepted: true });
      return;
    }

    const clickMatch = pathName.match(/^\/advertisements\/([^/]+)\/clicks$/);
    if (request.method === "POST" && clickMatch) {
      const body = await readBody(request);
      const ad = db.advertisements.find((item) => item.id === clickMatch[1]);
      if (!ad) {
        jsonResponse(response, 404, { error: "Anuncio nao encontrado." });
        return;
      }
      if (body.eventKey && db.advertisementClicks.some((event) => event.eventKey === body.eventKey)) {
        jsonResponse(response, 202, { duplicated: true });
        return;
      }
      ad.clicks += 1;
      db.advertisementClicks.push({ id: createId(), advertisementId: ad.id, eventKey: body.eventKey || null, occurredAt: new Date().toISOString() });
      saveDb(db);
      jsonResponse(response, 202, { accepted: true });
      return;
    }

    if (request.method === "GET" && pathName === "/admin/advertisements") {
      if (!requirePermission(request, response, db, "ads:read")) return;
      jsonResponse(response, 200, db.advertisements);
      return;
    }

    if (request.method === "POST" && pathName === "/admin/advertisements") {
      const user = requirePermission(request, response, db, "ads:write");
      if (!user) return;
      const body = await readBody(request);
      if (!body.advertiserName || !body.campaignTitle || !body.imageUrl || !body.startsAt || !body.endsAt) {
        jsonResponse(response, 400, { error: "Dados obrigatorios do anuncio ausentes." });
        return;
      }
      if (body.endsAt < body.startsAt) {
        jsonResponse(response, 400, { error: "Data final nao pode ser anterior a inicial." });
        return;
      }
      const ad = {
        id: createId(),
        advertiserName: body.advertiserName,
        campaignTitle: body.campaignTitle,
        imageUrl: body.imageUrl,
        destinationUrl: body.destinationUrl || "#",
        screen: body.screen || "all_site",
        startsAt: body.startsAt,
        endsAt: body.endsAt,
        type: body.type || "rotating_banner",
        status: body.status || "paused",
        impressions: 0,
        clicks: 0,
        createdBy: user.id,
        createdAt: new Date().toISOString()
      };
      db.advertisements.push(ad);
      saveDb(db);
      jsonResponse(response, 201, ad);
      return;
    }

    const adminAdMatch = pathName.match(/^\/admin\/advertisements\/([^/]+)$/);
    if (request.method === "PATCH" && adminAdMatch) {
      if (!requirePermission(request, response, db, "ads:write")) return;
      const body = await readBody(request);
      const ad = db.advertisements.find((item) => item.id === adminAdMatch[1]);
      if (!ad) {
        jsonResponse(response, 404, { error: "Anuncio nao encontrado." });
        return;
      }
      Object.assign(ad, {
        ...body,
        updatedAt: new Date().toISOString()
      });
      if (ad.endsAt < ad.startsAt) {
        jsonResponse(response, 400, { error: "Data final nao pode ser anterior a inicial." });
        return;
      }
      saveDb(db);
      jsonResponse(response, 200, ad);
      return;
    }

    if (request.method === "GET" && pathName === "/admin/dashboard/summary") {
      if (!requirePermission(request, response, db, "dashboard:read")) return;
      jsonResponse(response, 200, {
        registeredUsers: db.users.length,
        advertisements: db.advertisements.length,
        advertisementImpressions: db.advertisementImpressions.length,
        advertisementClicks: db.advertisementClicks.length,
        reports: db.reports.length,
        reportsByStatus: db.reports.reduce((acc, report) => {
          acc[report.status] = (acc[report.status] || 0) + 1;
          return acc;
        }, {})
      });
      return;
    }

    jsonResponse(response, 404, { error: "Rota nao encontrada." });
  } catch (error) {
    jsonResponse(response, 500, { error: error.message });
  }
}

function createServer() {
  validateRuntimeConfig();
  return http.createServer(route);
}

if (require.main === module) {
  validateRuntimeConfig();
  createServer().listen(PORT, () => {
    console.log(`Fala Cidadao API disponivel em http://localhost:${PORT}`);
  });
}

module.exports = { createServer, DB_PATH, closeDatabase };
