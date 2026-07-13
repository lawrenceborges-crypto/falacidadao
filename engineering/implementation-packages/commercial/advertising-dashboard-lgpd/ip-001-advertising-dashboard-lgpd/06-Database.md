# Database - PostgreSQL

## Novas tabelas

As tabelas abaixo devem ser adicionadas ao PostgreSQL:

- `advertisements`
- `advertisement_positions`
- `advertisement_clicks`
- `advertisement_impressions`
- `app_downloads`
- `user_marketing_consents`
- `user_segments`
- `email_campaigns`
- `whatsapp_campaigns`
- `campaign_recipients`
- `notification_preferences`

## Enums sugeridos

```sql
CREATE TYPE advertisement_status AS ENUM ('active', 'paused', 'ended');
CREATE TYPE advertisement_type AS ENUM ('fixed_banner', 'rotating_banner', 'sponsored_card', 'institutional', 'partner', 'public_utility');
CREATE TYPE app_screen AS ENUM ('splash', 'citizen_home', 'signup_login', 'new_report', 'media_upload', 'protocol_generated', 'report_tracking');
CREATE TYPE campaign_status AS ENUM ('draft', 'scheduled', 'running', 'finished', 'cancelled');
CREATE TYPE campaign_channel AS ENUM ('email', 'whatsapp', 'push', 'sms');
CREATE TYPE campaign_recipient_status AS ENUM ('pending', 'sent', 'delivered', 'failed', 'cancelled', 'opt_out');
```

## Estrutura sugerida

```sql
CREATE TABLE advertisement_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  screen app_screen NOT NULL,
  name VARCHAR(120) NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (screen, name)
);

CREATE TABLE advertisements (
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

CREATE TABLE advertisement_impressions (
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

CREATE TABLE advertisement_clicks (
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

CREATE TABLE app_downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform VARCHAR(40) NOT NULL,
  store VARCHAR(80),
  app_version VARCHAR(40),
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source VARCHAR(120),
  campaign VARCHAR(120)
);

CREATE TABLE user_marketing_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  accepted_terms BOOLEAN NOT NULL,
  accepted_privacy_policy BOOLEAN NOT NULL,
  allow_email_communications BOOLEAN NOT NULL DEFAULT FALSE,
  allow_whatsapp_messages BOOLEAN NOT NULL DEFAULT FALSE,
  allow_report_updates BOOLEAN NOT NULL DEFAULT TRUE,
  allow_campaigns_news_institutional BOOLEAN NOT NULL DEFAULT FALSE,
  terms_version VARCHAR(60),
  privacy_policy_version VARCHAR(60),
  source VARCHAR(80) NOT NULL DEFAULT 'app',
  consented_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  neighborhood VARCHAR(160),
  category VARCHAR(120),
  interest VARCHAR(120),
  source VARCHAR(80) NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, neighborhood, category, interest)
);

CREATE TABLE notification_preferences (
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

CREATE TABLE email_campaigns (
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

CREATE TABLE whatsapp_campaigns (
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

CREATE TABLE campaign_recipients (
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
```

## Indices sugeridos

```sql
CREATE INDEX idx_advertisements_position_status_dates ON advertisements (position_id, status, starts_at, ends_at);
CREATE INDEX idx_ad_impressions_ad_date ON advertisement_impressions (advertisement_id, occurred_at);
CREATE INDEX idx_ad_clicks_ad_date ON advertisement_clicks (advertisement_id, occurred_at);
CREATE INDEX idx_app_downloads_date_platform ON app_downloads (downloaded_at, platform);
CREATE INDEX idx_user_marketing_consents_user_date ON user_marketing_consents (user_id, consented_at DESC);
CREATE INDEX idx_user_segments_neighborhood ON user_segments (neighborhood);
CREATE INDEX idx_user_segments_category ON user_segments (category);
CREATE INDEX idx_campaign_recipients_user ON campaign_recipients (user_id);
```

## Observações de integração

- Substituir `user_id UUID` por FK real para a tabela de usuários existente.
- Substituir `created_by UUID` por FK real para usuários administrativos.
- Atualizar contadores `impressions_count` e `clicks_count` por transação ou rotina agregadora.
- Usar hash de IP quando necessário para auditoria, evitando armazenar IP puro sem justificativa.
