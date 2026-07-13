INSERT INTO api_users (email, name, profile, status, password_hash, email_confirmed_at)
VALUES
  ('comercial@jornaldeuberaba.com.br', 'Comercial JU', 'commercial', 'active', 'falacidadao-local-salt:e57fd917da3106e4190f4b9195cc3cf7d9750cd8894c04e9f860339f99e17e05', now()),
  ('marketing@jornaldeuberaba.com.br', 'Marketing JU', 'marketing', 'active', 'falacidadao-local-salt:e57fd917da3106e4190f4b9195cc3cf7d9750cd8894c04e9f860339f99e17e05', now()),
  ('bi@jornaldeuberaba.com.br', 'Gestao BI', 'bi_management', 'active', 'falacidadao-local-salt:e57fd917da3106e4190f4b9195cc3cf7d9750cd8894c04e9f860339f99e17e05', now()),
  ('jornalismo@jornaldeuberaba.com.br', 'Redacao JU', 'journalism', 'active', 'falacidadao-local-salt:e57fd917da3106e4190f4b9195cc3cf7d9750cd8894c04e9f860339f99e17e05', now()),
  ('admin@jornaldeuberaba.com.br', 'Administrador Geral', 'general_admin', 'active', 'falacidadao-local-salt:e57fd917da3106e4190f4b9195cc3cf7d9750cd8894c04e9f860339f99e17e05', now()),
  ('cidadao@exemplo.com', 'Cidadao Demonstracao', 'citizen', 'active', 'falacidadao-local-salt:e57fd917da3106e4190f4b9195cc3cf7d9750cd8894c04e9f860339f99e17e05', now())
ON CONFLICT (email) DO NOTHING;

INSERT INTO api_advertisements
  (advertiser_name, campaign_title, image_url, destination_url, screen, starts_at, ends_at, type, status, created_by)
SELECT
  'Jornal de Uberaba',
  'Informacao de utilidade publica',
  './assets/jornal-de-uberaba-logo.jpg',
  'https://www.jornaldeuberaba.com.br/pagina/26/falacidadao',
  'all_site',
  DATE '2026-01-01',
  DATE '2026-12-31',
  'institutional',
  'active',
  id
FROM api_users
WHERE email = 'admin@jornaldeuberaba.com.br'
  AND NOT EXISTS (
    SELECT 1 FROM api_advertisements WHERE campaign_title = 'Informacao de utilidade publica'
  );

INSERT INTO api_reports (protocol, status, category, neighborhood, description, identity_type, created_by_name, user_id)
SELECT
  '#FC-2026-0001',
  'Aguardando resposta',
  'Iluminacao publica',
  'Centro',
  'Poste apagado na Rua Artur Machado, proximo a praca central, deixando o trecho escuro durante a noite.',
  'identified',
  'Cidadao Demonstracao',
  id
FROM api_users
WHERE email = 'cidadao@exemplo.com'
ON CONFLICT (protocol) DO NOTHING;

INSERT INTO api_report_messages (report_id, user_id, author_role, message)
SELECT
  report.id,
  report.user_id,
  'citizen',
  report.description
FROM api_reports report
WHERE report.protocol = '#FC-2026-0001'
  AND NOT EXISTS (
    SELECT 1 FROM api_report_messages message WHERE message.report_id = report.id
  );
