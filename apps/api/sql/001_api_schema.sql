CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS api_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  profile TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  password_hash TEXT NOT NULL,
  email_confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_email_confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES api_users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_marketing_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES api_users(id) ON DELETE CASCADE,
  accepted_terms BOOLEAN NOT NULL DEFAULT TRUE,
  accepted_privacy_policy BOOLEAN NOT NULL DEFAULT TRUE,
  allow_email_communications BOOLEAN NOT NULL DEFAULT FALSE,
  allow_whatsapp_messages BOOLEAN NOT NULL DEFAULT FALSE,
  allow_report_updates BOOLEAN NOT NULL DEFAULT TRUE,
  allow_campaigns_news_institutional BOOLEAN NOT NULL DEFAULT FALSE,
  source TEXT NOT NULL DEFAULT 'api',
  consented_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_advertisements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertiser_name TEXT NOT NULL,
  campaign_title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  destination_url TEXT,
  screen TEXT NOT NULL DEFAULT 'all_site',
  starts_at DATE NOT NULL,
  ends_at DATE NOT NULL,
  type TEXT NOT NULL DEFAULT 'rotating_banner',
  status TEXT NOT NULL DEFAULT 'paused',
  impressions BIGINT NOT NULL DEFAULT 0,
  clicks BIGINT NOT NULL DEFAULT 0,
  created_by UUID REFERENCES api_users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (ends_at >= starts_at)
);

CREATE TABLE IF NOT EXISTS api_advertisement_impressions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES api_advertisements(id) ON DELETE CASCADE,
  event_key TEXT UNIQUE,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_advertisement_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES api_advertisements(id) ON DELETE CASCADE,
  event_key TEXT UNIQUE,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES api_users(id) ON DELETE SET NULL,
  protocol TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL,
  category TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  identity_type TEXT NOT NULL DEFAULT 'identified',
  created_by_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE api_reports
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES api_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS identity_type TEXT NOT NULL DEFAULT 'identified',
  ADD COLUMN IF NOT EXISTS created_by_name TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS api_report_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES api_reports(id) ON DELETE CASCADE,
  user_id UUID REFERENCES api_users(id) ON DELETE SET NULL,
  author_role TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_report_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES api_reports(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES api_users(id) ON DELETE SET NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  kind TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  storage_path TEXT NOT NULL,
  storage_provider TEXT NOT NULL DEFAULT 'local',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE api_report_attachments
  ADD COLUMN IF NOT EXISTS storage_provider TEXT NOT NULL DEFAULT 'local';

CREATE INDEX IF NOT EXISTS idx_api_ads_status_period
  ON api_advertisements (status, starts_at, ends_at);

CREATE INDEX IF NOT EXISTS idx_api_consents_user_date
  ON api_marketing_consents (user_id, consented_at DESC);

CREATE INDEX IF NOT EXISTS idx_api_reports_user_date
  ON api_reports (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_api_report_messages_report_date
  ON api_report_messages (report_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_api_report_attachments_report_date
  ON api_report_attachments (report_id, created_at ASC);

-- Pautas de campo: dispositivos de reportagem (ex.: Galaxy S26 com Tasker/MacroDroid)
-- e itens capturados em campo (notas, fotos, audios, videos).
CREATE TABLE IF NOT EXISTS api_field_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES api_users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  key_prefix TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  last_seen_at TIMESTAMPTZ,
  created_by UUID REFERENCES api_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS api_field_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL REFERENCES api_field_devices(id) ON DELETE CASCADE,
  user_id UUID REFERENCES api_users(id) ON DELETE SET NULL,
  client_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  text TEXT NOT NULL DEFAULT '',
  transcript TEXT NOT NULL DEFAULT '',
  captured_at TIMESTAMPTZ NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  accuracy_m DOUBLE PRECISION,
  location_label TEXT NOT NULL DEFAULT '',
  original_name TEXT,
  mime_type TEXT,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  storage_path TEXT,
  storage_provider TEXT,
  status TEXT NOT NULL DEFAULT 'received',
  draft JSONB,
  reviewed_by UUID REFERENCES api_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (device_id, client_id)
);

CREATE INDEX IF NOT EXISTS idx_api_field_items_status_date
  ON api_field_items (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_api_field_devices_user
  ON api_field_devices (user_id);
