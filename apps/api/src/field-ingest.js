"use strict";

/**
 * Pautas de campo (field ingest).
 *
 * Recebe material capturado por dispositivos de reportagem (ex.: Galaxy S26
 * automatizado com Modes and Routines + Tasker/MacroDroid) e o disponibiliza
 * para a redacao, com geracao opcional de rascunho por IA e revisao humana.
 *
 * O modulo e independente do mecanismo de persistencia: as rotas recebem um
 * repositorio (JSON local ou PostgreSQL) e as dependencias de infraestrutura
 * (storage, IA, autenticacao) por injecao.
 */

const crypto = require("crypto");

const DEVICE_KEY_HEADER = "x-device-key";
const DEVICE_KEY_PREFIX = "fcd_";

const FIELD_ITEM_KINDS = new Set(["note", "photo", "audio", "video"]);
const FIELD_ITEM_STATUSES = new Set(["received", "draft_generated", "approved", "discarded"]);

const FIELD_MEDIA_MIME_TYPES = {
  "image/jpeg": { kind: "photo", ext: ".jpg" },
  "image/png": { kind: "photo", ext: ".png" },
  "image/webp": { kind: "photo", ext: ".webp" },
  "image/heic": { kind: "photo", ext: ".heic" },
  "audio/mp4": { kind: "audio", ext: ".m4a" },
  "audio/x-m4a": { kind: "audio", ext: ".m4a" },
  "audio/aac": { kind: "audio", ext: ".aac" },
  "audio/mpeg": { kind: "audio", ext: ".mp3" },
  "audio/ogg": { kind: "audio", ext: ".ogg" },
  "audio/webm": { kind: "audio", ext: ".webm" },
  "audio/wav": { kind: "audio", ext: ".wav" },
  "audio/3gpp": { kind: "audio", ext: ".3gp" },
  "video/mp4": { kind: "video", ext: ".mp4" },
  "video/webm": { kind: "video", ext: ".webm" }
};

const MAX_TEXT_LENGTH = 20000;
const MAX_CLIENT_ID_LENGTH = 120;

class FieldValidationError extends Error {}

// ---------------------------------------------------------------------------
// Chaves de dispositivo
// ---------------------------------------------------------------------------

function generateDeviceKey() {
  return `${DEVICE_KEY_PREFIX}${crypto.randomBytes(32).toString("base64url")}`;
}

function hashDeviceKey(key) {
  return crypto.createHash("sha256").update(String(key)).digest("hex");
}

function deviceKeyPrefix(key) {
  return String(key).slice(0, DEVICE_KEY_PREFIX.length + 6);
}

// ---------------------------------------------------------------------------
// Validacao de entrada
// ---------------------------------------------------------------------------

function optionalNumber(value, { min, max, field }) {
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    throw new FieldValidationError(`Campo ${field} invalido.`);
  }
  return number;
}

function limitedText(value, field, maxLength = MAX_TEXT_LENGTH) {
  const text = String(value ?? "").trim();
  if (text.length > maxLength) {
    throw new FieldValidationError(`Campo ${field} excede ${maxLength} caracteres.`);
  }
  return text;
}

function decodeBase64(dataBase64) {
  const clean = String(dataBase64 || "").replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  if (!clean || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) {
    throw new FieldValidationError("Arquivo invalido.");
  }
  return Buffer.from(clean, "base64");
}

function safeName(fileName, fallback) {
  return String(fileName || fallback)
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120) || fallback;
}

/**
 * Normaliza o payload enviado pelo dispositivo.
 * Campos aceitos: clientId (obrigatorio, idempotencia), kind, text, transcript,
 * capturedAt, latitude, longitude, accuracy, locationLabel, fileName, mimeType, dataBase64.
 */
function validateFieldItemInput(body, { maxMediaBytes, now = new Date() }) {
  const clientId = limitedText(body.clientId, "clientId", MAX_CLIENT_ID_LENGTH);
  if (!clientId) throw new FieldValidationError("clientId e obrigatorio (chave de idempotencia).");
  if (!/^[\w.:\-]+$/.test(clientId)) throw new FieldValidationError("clientId contem caracteres invalidos.");

  const text = limitedText(body.text, "text");
  const transcript = limitedText(body.transcript, "transcript");
  const locationLabel = limitedText(body.locationLabel, "locationLabel", 200);

  const latitude = optionalNumber(body.latitude, { min: -90, max: 90, field: "latitude" });
  const longitude = optionalNumber(body.longitude, { min: -180, max: 180, field: "longitude" });
  const accuracyM = optionalNumber(body.accuracy, { min: 0, max: 100000, field: "accuracy" });
  if ((latitude === null) !== (longitude === null)) {
    throw new FieldValidationError("latitude e longitude devem ser enviadas juntas.");
  }

  let capturedAt = now;
  if (body.capturedAt !== undefined && body.capturedAt !== null && body.capturedAt !== "") {
    const raw = body.capturedAt;
    // Aceita ISO 8601 ou epoch (segundos ou milissegundos; o Tasker expoe %TIMES em segundos).
    const numeric = typeof raw === "number" || /^\d+$/.test(String(raw)) ? Number(raw) : null;
    capturedAt = numeric !== null ? new Date(numeric < 1e12 ? numeric * 1000 : numeric) : new Date(String(raw));
    if (Number.isNaN(capturedAt.getTime())) throw new FieldValidationError("capturedAt invalido.");
    if (capturedAt.getTime() > now.getTime() + 10 * 60 * 1000) {
      throw new FieldValidationError("capturedAt no futuro.");
    }
  }

  let media = null;
  if (body.dataBase64) {
    const mimeType = String(body.mimeType || "").toLowerCase();
    const mediaType = FIELD_MEDIA_MIME_TYPES[mimeType];
    if (!mediaType) throw new FieldValidationError("Tipo de arquivo nao permitido.");
    const buffer = decodeBase64(body.dataBase64);
    if (!buffer.length) throw new FieldValidationError("Arquivo vazio.");
    if (buffer.length > maxMediaBytes) throw new FieldValidationError("Arquivo excede o tamanho maximo permitido.");
    media = {
      buffer,
      mimeType,
      kind: mediaType.kind,
      extension: mediaType.ext,
      originalName: safeName(body.fileName, `campo${mediaType.ext}`),
      sizeBytes: buffer.length
    };
  }

  const kind = body.kind ? String(body.kind).toLowerCase() : media ? media.kind : "note";
  if (!FIELD_ITEM_KINDS.has(kind)) throw new FieldValidationError("kind invalido.");
  if (kind === "note" && !text && !transcript) throw new FieldValidationError("Nota sem conteudo.");
  if (kind !== "note" && !media) throw new FieldValidationError(`Itens do tipo ${kind} exigem arquivo.`);
  if (media && kind !== media.kind) throw new FieldValidationError("kind incompativel com o mimeType.");

  return {
    clientId,
    kind,
    text,
    transcript,
    capturedAt: capturedAt.toISOString(),
    latitude,
    longitude,
    accuracyM,
    locationLabel,
    media
  };
}

// ---------------------------------------------------------------------------
// IA editorial
// ---------------------------------------------------------------------------

function fieldDraftPrompt(items) {
  const lines = [
    "Voce e um jornalista profissional da Rede Correio.",
    "A partir do material bruto de campo abaixo, gere um RASCUNHO de materia em portugues do Brasil",
    "com titulo, subtitulo e 4 ou 5 paragrafos, em piramide invertida.",
    "Use somente fatos presentes no material. Nao invente nomes, numeros, datas, autoridades ou declaracoes.",
    "Quando faltar informacao essencial, sinalize no texto entre colchetes, por exemplo [CONFIRMAR: nome do orgao].",
    "Use linguagem jornalistica, imparcial e clara. Nao identifique fontes que nao estejam nomeadas no material.",
    "Retorne somente JSON neste formato: {\"title\":\"...\",\"subtitle\":\"...\",\"paragraphs\":[\"...\"],\"provider\":\"...\"}.",
    ""
  ];
  items.forEach((item, index) => {
    lines.push(`--- Item ${index + 1} (${item.kind}) ---`);
    lines.push(`Capturado em: ${item.capturedAt}`);
    if (item.locationLabel) lines.push(`Local: ${item.locationLabel}`);
    if (item.latitude !== null && item.latitude !== undefined) lines.push(`Coordenadas: ${item.latitude}, ${item.longitude}`);
    if (item.text) lines.push(`Anotacao do reporter: ${item.text}`);
    if (item.transcript) lines.push(`Transcricao: ${item.transcript}`);
    if (item.kind !== "note" && !item.text && !item.transcript) lines.push(`Arquivo de ${item.kind} sem descricao textual.`);
  });
  return lines.join("\n");
}

function localFieldDraft(items) {
  const first = items[0] || {};
  const place = first.locationLabel || "local informado pelo reporter";
  const facts = items
    .map((item) => [item.text, item.transcript].filter(Boolean).join(" "))
    .filter(Boolean);
  return {
    title: `[RASCUNHO] Pauta de campo em ${place}`,
    subtitle: "Material recebido do dispositivo de reportagem aguarda apuracao e edicao.",
    paragraphs: [
      `A equipe de reportagem registrou material em ${place} em ${first.capturedAt || "data nao informada"}.`,
      facts.length ? `Anotacoes de campo: ${facts.join(" ")}` : "O material recebido nao contem anotacoes textuais; a midia anexada deve ser analisada pela edicao.",
      "[CONFIRMAR] Fontes, nomes e dados oficiais devem ser verificados antes da publicacao.",
      "[CONFIRMAR] Ouvir as partes envolvidas e registrar o contraditorio."
    ],
    provider: "local"
  };
}

// ---------------------------------------------------------------------------
// Representacoes publicas
// ---------------------------------------------------------------------------

function pick(row, snake, camel) {
  return row[snake] !== undefined ? row[snake] : row[camel];
}

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : value;
}

function publicFieldDevice(row) {
  return {
    id: row.id,
    userId: pick(row, "user_id", "userId"),
    label: row.label,
    keyPrefix: pick(row, "key_prefix", "keyPrefix"),
    status: row.status,
    lastSeenAt: toIso(pick(row, "last_seen_at", "lastSeenAt")) || null,
    createdAt: toIso(pick(row, "created_at", "createdAt")),
    revokedAt: toIso(pick(row, "revoked_at", "revokedAt")) || null
  };
}

function nullableNumber(value) {
  return value === null || value === undefined ? null : Number(value);
}

function publicFieldItem(row) {
  const hasMedia = Boolean(pick(row, "storage_path", "storagePath"));
  return {
    id: row.id,
    deviceId: pick(row, "device_id", "deviceId"),
    userId: pick(row, "user_id", "userId") || null,
    clientId: pick(row, "client_id", "clientId"),
    kind: row.kind,
    text: row.text || "",
    transcript: row.transcript || "",
    capturedAt: toIso(pick(row, "captured_at", "capturedAt")),
    latitude: nullableNumber(row.latitude),
    longitude: nullableNumber(row.longitude),
    accuracyM: nullableNumber(pick(row, "accuracy_m", "accuracyM")),
    locationLabel: pick(row, "location_label", "locationLabel") || "",
    media: hasMedia
      ? {
          originalName: pick(row, "original_name", "originalName"),
          mimeType: pick(row, "mime_type", "mimeType"),
          sizeBytes: Number(pick(row, "size_bytes", "sizeBytes") || 0),
          downloadUrl: `/admin/field-items/${encodeURIComponent(row.id)}/media`
        }
      : null,
    status: row.status,
    draft: row.draft || null,
    reviewedBy: pick(row, "reviewed_by", "reviewedBy") || null,
    createdAt: toIso(pick(row, "created_at", "createdAt")),
    updatedAt: toIso(pick(row, "updated_at", "updatedAt"))
  };
}

// ---------------------------------------------------------------------------
// Rotas
// ---------------------------------------------------------------------------

/**
 * Trata as rotas de pautas de campo. Retorna true quando a rota foi atendida.
 *
 * ctx:
 *   repo                 repositorio (ver field-repository.js)
 *   readBody(request)    leitura do JSON
 *   json(response, status, payload)
 *   requirePermission(request, response, permission) -> user | null (ja responde 401/403)
 *   storeObject(objectKey, mimeType, buffer) -> { provider, storagePath }
 *   readObject({ storageProvider, storagePath }) -> Buffer | null
 *   sendBinary(response, buffer, mimeType, fileName)
 *   generateDraft(prompt) -> article | null
 *   maxMediaBytes
 *   log(event, data)     auditoria estruturada
 */
async function handleFieldRoutes(request, response, pathName, ctx) {
  if (!pathName.startsWith("/field/") && !pathName.startsWith("/admin/field-")) return false;
  const { repo, json } = ctx;

  // --- Ingestao a partir do dispositivo -----------------------------------
  if (request.method === "POST" && pathName === "/field/ingest") {
    const key = String(request.headers[DEVICE_KEY_HEADER] || "");
    const device = key.startsWith(DEVICE_KEY_PREFIX) ? await repo.findActiveDeviceByKeyHash(hashDeviceKey(key)) : null;
    if (!device) {
      json(response, 401, { error: "Chave de dispositivo invalida ou revogada." });
      return true;
    }

    let input;
    try {
      input = validateFieldItemInput(await ctx.readBody(request), { maxMediaBytes: ctx.maxMediaBytes });
    } catch (error) {
      if (error instanceof FieldValidationError) {
        json(response, 400, { error: error.message });
        return true;
      }
      throw error;
    }

    await repo.touchDevice(device.id);

    const existing = await repo.findItemByClientId(device.id, input.clientId);
    if (existing) {
      json(response, 200, { duplicated: true, item: publicFieldItem(existing) });
      return true;
    }

    const itemId = crypto.randomUUID();
    let stored = null;
    if (input.media) {
      const objectKey = `field/${device.id}/${itemId}${input.media.extension}`;
      stored = await ctx.storeObject(objectKey, input.media.mimeType, input.media.buffer);
    }

    const { item, duplicated } = await repo.createItem({
      id: itemId,
      deviceId: device.id,
      userId: device.userId,
      clientId: input.clientId,
      kind: input.kind,
      text: input.text,
      transcript: input.transcript,
      capturedAt: input.capturedAt,
      latitude: input.latitude,
      longitude: input.longitude,
      accuracyM: input.accuracyM,
      locationLabel: input.locationLabel,
      originalName: input.media?.originalName || null,
      mimeType: input.media?.mimeType || null,
      sizeBytes: input.media?.sizeBytes || 0,
      storagePath: stored?.storagePath || null,
      storageProvider: stored?.provider || null
    });

    ctx.log("field_item_received", { itemId: item.id, deviceId: device.id, kind: input.kind, duplicated: Boolean(duplicated) });
    json(response, duplicated ? 200 : 201, { duplicated: Boolean(duplicated), item: publicFieldItem(item) });
    return true;
  }

  // --- Gestao de dispositivos ----------------------------------------------
  if (request.method === "GET" && pathName === "/admin/field-devices") {
    if (!await ctx.requirePermission(request, response, "field:manage")) return true;
    const devices = await repo.listDevices();
    json(response, 200, devices.map(publicFieldDevice));
    return true;
  }

  if (request.method === "POST" && pathName === "/admin/field-devices") {
    const admin = await ctx.requirePermission(request, response, "field:manage");
    if (!admin) return true;
    const body = await ctx.readBody(request);
    const label = String(body.label || "").trim().slice(0, 120);
    const userId = String(body.userId || "").trim();
    if (!label || !userId) {
      json(response, 400, { error: "label e userId sao obrigatorios." });
      return true;
    }
    const owner = await repo.findUserById(userId);
    if (!owner || owner.profile === "citizen") {
      json(response, 400, { error: "userId deve ser um usuario da equipe (nao cidadao)." });
      return true;
    }
    const deviceKey = generateDeviceKey();
    const device = await repo.createDevice({
      id: crypto.randomUUID(),
      userId,
      label,
      keyHash: hashDeviceKey(deviceKey),
      keyPrefix: deviceKeyPrefix(deviceKey),
      createdBy: admin.id
    });
    ctx.log("field_device_created", { deviceId: device.id, userId, createdBy: admin.id });
    // A chave so e exibida nesta resposta; apenas o hash e persistido.
    json(response, 201, { device: publicFieldDevice(device), deviceKey });
    return true;
  }

  const revokeMatch = pathName.match(/^\/admin\/field-devices\/([^/]+)\/revoke$/);
  if (request.method === "POST" && revokeMatch) {
    const admin = await ctx.requirePermission(request, response, "field:manage");
    if (!admin) return true;
    const device = await repo.revokeDevice(decodeURIComponent(revokeMatch[1]));
    if (!device) {
      json(response, 404, { error: "Dispositivo nao encontrado." });
      return true;
    }
    ctx.log("field_device_revoked", { deviceId: device.id, revokedBy: admin.id });
    json(response, 200, publicFieldDevice(device));
    return true;
  }

  // --- Fila editorial ------------------------------------------------------
  if (request.method === "GET" && pathName === "/admin/field-items") {
    if (!await ctx.requirePermission(request, response, "field:read")) return true;
    const url = new URL(request.url, "http://localhost");
    const status = url.searchParams.get("status");
    if (status && !FIELD_ITEM_STATUSES.has(status)) {
      json(response, 400, { error: "status invalido." });
      return true;
    }
    const items = await repo.listItems({ status });
    json(response, 200, items.map(publicFieldItem));
    return true;
  }

  const mediaMatch = pathName.match(/^\/admin\/field-items\/([^/]+)\/media$/);
  if (request.method === "GET" && mediaMatch) {
    if (!await ctx.requirePermission(request, response, "field:read")) return true;
    const item = await repo.getItem(decodeURIComponent(mediaMatch[1]));
    const view = item && publicFieldItem(item);
    if (!view?.media) {
      json(response, 404, { error: "Midia nao encontrada." });
      return true;
    }
    const buffer = await ctx.readObject({
      storageProvider: pick(item, "storage_provider", "storageProvider"),
      storagePath: pick(item, "storage_path", "storagePath")
    });
    if (!buffer) {
      json(response, 404, { error: "Arquivo nao encontrado no storage." });
      return true;
    }
    ctx.sendBinary(response, buffer, view.media.mimeType, view.media.originalName);
    return true;
  }

  const draftMatch = pathName.match(/^\/admin\/field-items\/([^/]+)\/generate-draft$/);
  if (request.method === "POST" && draftMatch) {
    const user = await ctx.requirePermission(request, response, "field:write");
    if (!user) return true;
    const item = await repo.getItem(decodeURIComponent(draftMatch[1]));
    if (!item) {
      json(response, 404, { error: "Item nao encontrado." });
      return true;
    }
    const body = await ctx.readBody(request);
    // Permite consolidar varios itens da mesma pauta em um unico rascunho.
    const relatedIds = Array.isArray(body.relatedItemIds) ? body.relatedItemIds.map(String).slice(0, 20) : [];
    const related = [];
    for (const relatedId of relatedIds) {
      if (relatedId === item.id) continue;
      const relatedItem = await repo.getItem(relatedId);
      if (relatedItem) related.push(relatedItem);
    }
    const sources = [item, ...related].map(publicFieldItem);
    const article = (await ctx.generateDraft(fieldDraftPrompt(sources))) || localFieldDraft(sources);
    const draft = { ...article, generatedAt: new Date().toISOString(), generatedBy: user.id, sourceItemIds: sources.map((s) => s.id) };
    const updated = await repo.updateItem(item.id, { status: "draft_generated", draft });
    ctx.log("field_draft_generated", { itemId: item.id, provider: article.provider, userId: user.id });
    json(response, 200, publicFieldItem(updated));
    return true;
  }

  const statusMatch = pathName.match(/^\/admin\/field-items\/([^/]+)\/status$/);
  if (request.method === "PATCH" && statusMatch) {
    const user = await ctx.requirePermission(request, response, "field:write");
    if (!user) return true;
    const body = await ctx.readBody(request);
    const status = String(body.status || "");
    if (!["approved", "discarded", "received"].includes(status)) {
      json(response, 400, { error: "status deve ser approved, discarded ou received." });
      return true;
    }
    const updated = await repo.updateItem(decodeURIComponent(statusMatch[1]), { status, reviewedBy: user.id });
    if (!updated) {
      json(response, 404, { error: "Item nao encontrado." });
      return true;
    }
    ctx.log("field_item_status_changed", { itemId: updated.id, status, userId: user.id });
    json(response, 200, publicFieldItem(updated));
    return true;
  }

  return false;
}

module.exports = {
  DEVICE_KEY_HEADER,
  FIELD_MEDIA_MIME_TYPES,
  FieldValidationError,
  fieldDraftPrompt,
  generateDeviceKey,
  handleFieldRoutes,
  hashDeviceKey,
  localFieldDraft,
  publicFieldDevice,
  publicFieldItem,
  validateFieldItemInput
};
