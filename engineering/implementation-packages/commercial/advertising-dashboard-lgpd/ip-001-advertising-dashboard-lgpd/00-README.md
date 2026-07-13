# IP-001 - Publicidade, Dashboard Estratégico e Base LGPD

## Objetivo

Incluir no FalaCidadao os recursos comerciais e estratégicos do Jornal de Uberaba:

- Espaços de publicidade no aplicativo do cidadão.
- Painel administrativo para gestão de anúncios.
- Dashboard com indicadores de usuários, denúncias e publicidade.
- Banco de dados de cidadãos com consentimentos LGPD.
- Base técnica para futuras campanhas por WhatsApp, e-mail, push e SMS.

## Escopo do MVP

- Banner simples na tela de abertura.
- Publicidade na tela de nova denúncia.
- Publicidade na tela de protocolo gerado após envio.
- Dashboard básico com usuários cadastrados.
- Dashboard básico com denúncias por mês.
- Dashboard básico com denúncias por status.
- Cadastro e alteração de consentimentos LGPD.
- Estrutura inicial para futuras campanhas por WhatsApp e e-mail.

## Escopo da versão avançada

- Gestão completa de anúncios.
- Controle de impressões e cliques.
- Relatórios comerciais.
- Segmentação da audiência por bairro e categoria.
- Campanhas por bairro e interesse.
- Integração com WhatsApp Business API.
- Integração com plataforma de e-mail marketing.
- Automação de mensagens.
- Mapa de calor das denúncias.
- Ranking de bairros, categorias e órgãos mais acionados.

## Perfis de acesso

- Comercial: cadastra e acompanha anúncios.
- Marketing: gerencia campanhas e base de usuários.
- BI/Gestão: visualiza dashboards e relatórios.
- Jornalismo: trata denúncias e matérias.
- Administrador geral: controla todo o sistema.

## Documentos

- `01-Feature.md`: descrição funcional.
- `02-UserStories.md`: histórias de usuário.
- `03-Requirements.md`: requisitos funcionais e não funcionais.
- `04-BusinessRules.md`: regras comerciais, LGPD e métricas.
- `05-UseCases.md`: casos de uso.
- `06-Database.md`: tabelas PostgreSQL.
- `07-OpenAPI.yaml`: contratos iniciais da API.
- `08-TestPlan.md`: plano de testes.
- `09-CodexTasks.md`: tarefas de implementação.
- `10-Acceptance.md`: critérios de aceite.
- `11-Traceability.md`: rastreabilidade.
- `12-CODEX_INSTRUCTIONS.md`: instruções para implementação.
- `13-PostgreSQL-Migration.sql`: migration PostgreSQL completa.
- `14-Implementation-Report.md`: relatório de aplicação, pendências e teste local.

## Interface local de referência

Foi criada uma interface local em:

- `apps/falacidadao-commercial-reference/index.html`
- `apps/falacidadao-commercial-reference/styles.css`
- `apps/falacidadao-commercial-reference/app.js`

Ela demonstra as telas do cidadão, painel de anúncios, dashboard administrativo e preferências LGPD.
