"use strict";

/**
 * Repositorios de pautas de campo: um para o modo JSON local (prototipo/offline)
 * e outro para PostgreSQL (producao). Ambos expoem a mesma interface.
 */

function jsonFieldRepository({ loadDb, saveDb }) {
  function withDb(mutator) {
    const db = loadDb();
    db.fieldDevices ||= [];
    db.fieldItems ||= [];
    const result = mutator(db);
    return { db, result };
  }

  function read(selector) {
    return withDb(selector).result;
  }

  function write(mutator) {
    const { db, result } = withDb(mutator);
    saveDb(db);
    return result;
  }

  const byDate = (a, b) => String(b.createdAt).localeCompare(String(a.createdAt));

  return {
    async findUserById(id) {
      return read((db) => db.users.find((user) => user.id === id) || null);
    },
    async createDevice(device) {
      return write((db) => {
        const row = { ...device, status: "active", lastSeenAt: null, createdAt: new Date().toISOString(), revokedAt: null };
        db.fieldDevices.push(row);
        return row;
      });
    },
    async listDevices() {
      return read((db) => [...db.fieldDevices].sort(byDate));
    },
    async revokeDevice(id) {
      return write((db) => {
        const device = db.fieldDevices.find((item) => item.id === id);
        if (!device) return null;
        if (device.status !== "revoked") {
          device.status = "revoked";
          device.revokedAt = new Date().toISOString();
        }
        return device;
      });
    },
    async findActiveDeviceByKeyHash(keyHash) {
      return read((db) => db.fieldDevices.find((item) => item.keyHash === keyHash && item.status === "active") || null);
    },
    async touchDevice(id) {
      write((db) => {
        const device = db.fieldDevices.find((item) => item.id === id);
        if (device) device.lastSeenAt = new Date().toISOString();
      });
    },
    async findItemByClientId(deviceId, clientId) {
      return read((db) => db.fieldItems.find((item) => item.deviceId === deviceId && item.clientId === clientId) || null);
    },
    async createItem(item) {
      return write((db) => {
        const existing = db.fieldItems.find((row) => row.deviceId === item.deviceId && row.clientId === item.clientId);
        if (existing) return { item: existing, duplicated: true };
        const now = new Date().toISOString();
        const row = { ...item, status: "received", draft: null, reviewedBy: null, createdAt: now, updatedAt: now };
        db.fieldItems.push(row);
        return { item: row, duplicated: false };
      });
    },
    async listItems({ status } = {}) {
      return read((db) => db.fieldItems.filter((item) => !status || item.status === status).sort(byDate));
    },
    async getItem(id) {
      return read((db) => db.fieldItems.find((item) => item.id === id) || null);
    },
    async updateItem(id, changes) {
      return write((db) => {
        const item = db.fieldItems.find((row) => row.id === id);
        if (!item) return null;
        Object.assign(item, changes, { updatedAt: new Date().toISOString() });
        return item;
      });
    }
  };
}

function pgFieldRepository({ query }) {
  return {
    async findUserById(id) {
      const result = await query("SELECT * FROM api_users WHERE id::text = $1", [id]);
      return result.rows[0] || null;
    },
    async createDevice(device) {
      const result = await query(
        `INSERT INTO api_field_devices (id, user_id, label, key_hash, key_prefix, created_by)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [device.id, device.userId, device.label, device.keyHash, device.keyPrefix, device.createdBy]
      );
      return result.rows[0];
    },
    async listDevices() {
      const result = await query("SELECT * FROM api_field_devices ORDER BY created_at DESC");
      return result.rows;
    },
    async revokeDevice(id) {
      const result = await query(
        `UPDATE api_field_devices
         SET status = 'revoked', revoked_at = COALESCE(revoked_at, now())
         WHERE id::text = $1
         RETURNING *`,
        [id]
      );
      return result.rows[0] || null;
    },
    async findActiveDeviceByKeyHash(keyHash) {
      const result = await query(
        "SELECT *, user_id AS \"userId\" FROM api_field_devices WHERE key_hash = $1 AND status = 'active'",
        [keyHash]
      );
      return result.rows[0] || null;
    },
    async touchDevice(id) {
      await query("UPDATE api_field_devices SET last_seen_at = now() WHERE id = $1", [id]);
    },
    async findItemByClientId(deviceId, clientId) {
      const result = await query("SELECT * FROM api_field_items WHERE device_id = $1 AND client_id = $2", [deviceId, clientId]);
      return result.rows[0] || null;
    },
    async createItem(item) {
      const result = await query(
        `INSERT INTO api_field_items (
           id, device_id, user_id, client_id, kind, text, transcript, captured_at,
           latitude, longitude, accuracy_m, location_label,
           original_name, mime_type, size_bytes, storage_path, storage_provider
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
         ON CONFLICT (device_id, client_id) DO NOTHING
         RETURNING *`,
        [
          item.id, item.deviceId, item.userId, item.clientId, item.kind, item.text, item.transcript, item.capturedAt,
          item.latitude, item.longitude, item.accuracyM, item.locationLabel,
          item.originalName, item.mimeType, item.sizeBytes, item.storagePath, item.storageProvider
        ]
      );
      if (result.rows.length) return { item: result.rows[0], duplicated: false };
      return { item: await this.findItemByClientId(item.deviceId, item.clientId), duplicated: true };
    },
    async listItems({ status } = {}) {
      const result = status
        ? await query("SELECT * FROM api_field_items WHERE status = $1 ORDER BY created_at DESC LIMIT 500", [status])
        : await query("SELECT * FROM api_field_items ORDER BY created_at DESC LIMIT 500");
      return result.rows;
    },
    async getItem(id) {
      const result = await query("SELECT * FROM api_field_items WHERE id::text = $1", [id]);
      return result.rows[0] || null;
    },
    async updateItem(id, changes) {
      const result = await query(
        `UPDATE api_field_items
         SET status = COALESCE($2, status),
             draft = COALESCE($3::jsonb, draft),
             reviewed_by = COALESCE($4, reviewed_by),
             updated_at = now()
         WHERE id::text = $1
         RETURNING *`,
        [id, changes.status || null, changes.draft ? JSON.stringify(changes.draft) : null, changes.reviewedBy || null]
      );
      return result.rows[0] || null;
    }
  };
}

module.exports = { jsonFieldRepository, pgFieldRepository };
