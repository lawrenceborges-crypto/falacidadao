-- FalaCidadao - Modulo Comercial, Publicidade, Dashboard, LGPD e Banco Estrategico
-- Migration PostgreSQL completa para as tabelas solicitadas.
-- Execute este arquivo no banco PostgreSQL do FalaCidadao.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'advertisement_status') THEN
    CREATE TYPE advertisement_status AS ENUM ('active', 'paused', 'ended');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'advertisement_type') THEN
    CREATE TYPE advertisement_type AS ENUM (
      'fixed_banner',
      'rotating_banner',
      'sponsored_card',
      'institutional',
      'partner',
      'public_utility'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_screen') THEN
    CREATE TYPE app_screen AS ENUM (
      'splash',
      'citizen_home',
      'signup_login',
      'new_report',
      'media_upload',
      'protocol_generated',
      'report_tracking'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'campaign_status') THEN
    CREATE TYPE campaign_status AS ENUM ('draft', 'scheduled', 'running', 'finished', 'cancelled');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'campaign_channel') THEN
    CREATE TYPE campaign_channel AS ENUM ('email', 'whatsapp', 'push', 'sms');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'campaign_recipient_status') THEN
    CREATE TYPE campaign_recipient_status AS ENUM (
      'pending',
      'sent',
      'delivered',
      'failed',
      'cancelled',
      'opt_out'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'access_profile_code') THEN
    CREATE TYPE access_profile_code AS ENUM (
      'commercial',
      'marketing',
      'bi_management',
      'journalism',
      'general_admin'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'email_confirmation_status') THEN
    CREATE TYPE email_confirmation_status AS ENUM ('pending', 'confirmed', 'expired', 'blocked');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS advertisement_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  screen app_screen NOT NULL,
  name VARCHAR(120) NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (screen, name)
);

CREATE TABLE IF NOT EXISTS advertisements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertiser_name VARCHAR(160) NOT NULL,
  campaign_title VARCHAR(180) NOT NULL,
  image_url TEXT NOT NULL,
  destination_url TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  position_id UUID NOT NULL REFERENCES advertisement_positions(id),
  type advertisement_type NOT NULL,
  status advertisement_status NOT NULL DEFAULT 'paused',
  priority INTEGER NOT NULL DEFAULT 0,
  impressions_count BIGINT NOT NULL DEFAULT 0,
  clicks_count BIGINT NOT NULL DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (ends_at >= starts_at)
);

CREATE TABLE IF NOT EXISTS advertisement_impressions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES advertisements(id),
  position_id UUID NOT NULL REFERENCES advertisement_positions(id),
  user_id UUID,
  anonymous_session_id VARCHAR(120),
  event_key VARCHAR(160),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_agent TEXT,
  ip_hash VARCHAR(128),
  UNIQUE (event_key)
);

CREATE TABLE IF NOT EXISTS advertisement_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advertisement_id UUID NOT NULL REFERENCES advertisements(id),
  position_id UUID NOT NULL REFERENCES advertisement_positions(id),
  user_id UUID,
  anonymous_session_id VARCHAR(120),
  event_key VARCHAR(160),
  destination_url TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_agent TEXT,
  ip_hash VARCHAR(128),
  UNIQUE (event_key)
);

CREATE TABLE IF NOT EXISTS app_downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform VARCHAR(40) NOT NULL,
  store VARCHAR(80),
  app_version VARCHAR(40),
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source VARCHAR(120),
  campaign VARCHAR(120)
);

CREATE TABLE IF NOT EXISTS user_marketing_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  accepted_terms BOOLEAN NOT NULL,
  accepted_privacy_policy BOOLEAN NOT NULL,
  allow_email_communications BOOLEAN NOT NULL DEFAULT FALSE,
  allow_whatsapp_messages BOOLEAN NOT NULL DEFAULT FALSE,
  allow_report_updates BOOLEAN NOT NULL DEFAULT TRUE,
  allow_campaigns_news_institutional BOOLEAN NOT NULL DEFAULT FALSE,
  allow_opinion_surveys BOOLEAN NOT NULL DEFAULT FALSE,
  allow_app_notifications BOOLEAN NOT NULL DEFAULT FALSE,
  declared_information_truthful BOOLEAN NOT NULL DEFAULT FALSE,
  declared_content_responsibility BOOLEAN NOT NULL DEFAULT FALSE,
  acknowledged_journalistic_verification BOOLEAN NOT NULL DEFAULT FALSE,
  acknowledged_email_confirmation BOOLEAN NOT NULL DEFAULT FALSE,
  accepted_terms_at TIMESTAMPTZ,
  accepted_privacy_policy_at TIMESTAMPTZ,
  terms_version VARCHAR(60),
  privacy_policy_version VARCHAR(60),
  source VARCHAR(80) NOT NULL DEFAULT 'app',
  consented_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS legal_document_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_type VARCHAR(80) NOT NULL,
  title VARCHAR(220) NOT NULL,
  version VARCHAR(60) NOT NULL,
  effective_date DATE NOT NULL,
  content_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (document_type, version)
);

CREATE TABLE IF NOT EXISTS user_identity_onboarding (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  full_name VARCHAR(180) NOT NULL,
  birth_date DATE NOT NULL,
  email VARCHAR(180) NOT NULL,
  whatsapp VARCHAR(40) NOT NULL,
  whatsapp_verified_at TIMESTAMPTZ,
  email_confirmation_status email_confirmation_status NOT NULL DEFAULT 'pending',
  email_confirmation_code_hash VARCHAR(160),
  email_confirmation_sent_at TIMESTAMPTZ,
  email_confirmed_at TIMESTAMPTZ,
  email_confirmation_attempts INTEGER NOT NULL DEFAULT 0,
  last_access_at TIMESTAMPTZ,
  account_activated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  neighborhood VARCHAR(160),
  category VARCHAR(120),
  interest VARCHAR(120),
  source VARCHAR(80) NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, neighborhood, category, interest)
);

CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  email_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  whatsapp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  push_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sms_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  report_updates_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  marketing_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS email_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(180) NOT NULL,
  subject VARCHAR(220) NOT NULL,
  content_template TEXT,
  target_neighborhood VARCHAR(160),
  target_category VARCHAR(120),
  status campaign_status NOT NULL DEFAULT 'draft',
  scheduled_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS whatsapp_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(180) NOT NULL,
  message_template TEXT NOT NULL,
  target_neighborhood VARCHAR(160),
  target_category VARCHAR(120),
  status campaign_status NOT NULL DEFAULT 'draft',
  scheduled_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS campaign_recipients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL,
  campaign_channel campaign_channel NOT NULL,
  user_id UUID NOT NULL,
  status campaign_recipient_status NOT NULL DEFAULT 'pending',
  sent_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  failed_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, campaign_channel, user_id)
);

CREATE TABLE IF NOT EXISTS access_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code access_profile_code NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_advertisements_position_status_dates
  ON advertisements (position_id, status, starts_at, ends_at);

CREATE INDEX IF NOT EXISTS idx_ad_impressions_ad_date
  ON advertisement_impressions (advertisement_id, occurred_at);

CREATE INDEX IF NOT EXISTS idx_ad_clicks_ad_date
  ON advertisement_clicks (advertisement_id, occurred_at);

CREATE INDEX IF NOT EXISTS idx_app_downloads_date_platform
  ON app_downloads (downloaded_at, platform);

CREATE INDEX IF NOT EXISTS idx_user_marketing_consents_user_date
  ON user_marketing_consents (user_id, consented_at DESC);

CREATE INDEX IF NOT EXISTS idx_legal_document_versions_active
  ON legal_document_versions (document_type, is_active, effective_date);

CREATE INDEX IF NOT EXISTS idx_user_identity_onboarding_email_confirmation_status
  ON user_identity_onboarding (email_confirmation_status);

CREATE INDEX IF NOT EXISTS idx_user_segments_neighborhood
  ON user_segments (neighborhood);

CREATE INDEX IF NOT EXISTS idx_user_segments_category
  ON user_segments (category);

CREATE INDEX IF NOT EXISTS idx_campaign_recipients_user
  ON campaign_recipients (user_id);

CREATE INDEX IF NOT EXISTS idx_campaign_recipients_campaign
  ON campaign_recipients (campaign_id, campaign_channel);

INSERT INTO advertisement_positions (screen, name, description)
VALUES
  ('splash', 'Banner de abertura', 'Banner simples exibido na abertura do aplicativo'),
  ('citizen_home', 'Banner tela inicial', 'Publicidade exibida na tela inicial do cidadao'),
  ('signup_login', 'Banner cadastro/login', 'Publicidade exibida no cadastro e login'),
  ('new_report', 'Banner nova denuncia', 'Publicidade exibida na tela de nova denuncia'),
  ('media_upload', 'Banner envio de midia', 'Publicidade exibida no envio de fotos e videos'),
  ('protocol_generated', 'Banner protocolo gerado', 'Publicidade exibida apos o envio da denuncia'),
  ('report_tracking', 'Banner acompanhamento', 'Publicidade exibida no acompanhamento da denuncia')
ON CONFLICT (screen, name) DO NOTHING;

INSERT INTO access_profiles (code, name, description)
VALUES
  ('commercial', 'Comercial', 'Cadastra e acompanha anuncios'),
  ('marketing', 'Marketing', 'Gerencia campanhas e base de usuarios'),
  ('bi_management', 'BI/Gestao', 'Visualiza dashboards e relatorios'),
  ('journalism', 'Jornalismo', 'Trata denuncias e materias'),
  ('general_admin', 'Administrador geral', 'Controla todo o sistema')
ON CONFLICT (code) DO NOTHING;

INSERT INTO legal_document_versions (document_type, title, version, effective_date, content_url, is_active)
VALUES
  (
    'terms_privacy_consent',
    'Termo de Uso, Responsabilidade, Consentimento e Politica de Privacidade',
    '2026-07-01',
    DATE '2026-07-01',
    'apps/falacidadao-commercial-reference/termo-uso-privacidade.html',
    TRUE
  )
ON CONFLICT (document_type, version) DO NOTHING;
