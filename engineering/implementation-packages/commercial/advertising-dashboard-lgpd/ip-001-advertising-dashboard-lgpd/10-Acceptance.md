# Acceptance Criteria

## MVP

- AC-001 O aplicativo exibe banner simples na tela de abertura.
- AC-002 O aplicativo exibe publicidade na tela de nova denúncia.
- AC-003 O aplicativo exibe publicidade na tela de protocolo gerado.
- AC-004 O aplicativo funciona normalmente quando não há anúncio ativo.
- AC-005 O sistema registra impressões de anúncios exibidos.
- AC-006 O sistema registra cliques de anúncios acionados.
- AC-007 O cadastro exige aceite dos Termos de Uso.
- AC-008 O cadastro exige aceite da Política de Privacidade.
- AC-009 O cidadão consegue autorizar ou negar e-mail, WhatsApp, informações de denúncia, campanhas, notícias e comunicados.
- AC-010 O cidadão consegue alterar permissões depois.
- AC-011 O dashboard básico mostra usuários cadastrados.
- AC-012 O dashboard básico mostra denúncias por mês.
- AC-013 O dashboard básico mostra denúncias por status.
- AC-014 A base contém estrutura para futuro uso de WhatsApp e e-mail.
- AC-015 Perfis administrativos novos existem e têm permissões compatíveis.

## Versão avançada

- AC-016 Comercial cadastra, edita, ativa, pausa e encerra anúncios pelo painel.
- AC-017 Painel mostra impressões e cliques por anúncio.
- AC-018 Dashboard mostra todos os indicadores estratégicos obrigatórios.
- AC-019 Marketing segmenta audiência por bairro.
- AC-020 Marketing segmenta audiência por categoria/interesse.
- AC-021 Campanhas respeitam consentimentos LGPD e preferências por canal.
- AC-022 Sistema prepara integrações com WhatsApp Business API e e-mail marketing.
- AC-023 Sistema suporta automação de mensagens.
- AC-024 Dashboard exibe mapa de calor de denúncias.
- AC-025 Dashboard exibe ranking de bairros e órgãos mais acionados.

## Critérios de qualidade

- AC-026 Nenhum dado pessoal sensível é exposto em dashboard agregado sem necessidade operacional.
- AC-027 Eventos de impressão e clique usam idempotência quando `event_key` é enviado.
- AC-028 Relatórios administrativos aplicam controle de acesso por perfil.
- AC-029 Todas as tabelas novas possuem datas de criação ou ocorrência.
- AC-030 Consentimentos registram origem, data e versão de termos/política quando disponível.
