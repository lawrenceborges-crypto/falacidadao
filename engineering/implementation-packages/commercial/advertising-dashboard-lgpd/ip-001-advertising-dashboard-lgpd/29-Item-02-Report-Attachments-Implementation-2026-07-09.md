# Item 02 - Anexos reais em denuncias

Data: 2026-07-09

## Objetivo

Implementar upload real de fotos e videos nas denuncias, com autenticacao, persistencia, metadados no PostgreSQL e arquivo gravado em disco pelo backend.

## Implementado

- Nova tabela PostgreSQL `api_report_attachments`.
- Rotas protegidas:
  - `POST /reports/:idOrProtocol/attachments`
  - `GET /reports/:idOrProtocol/attachments`
  - `GET /reports/:idOrProtocol/attachments/:attachmentId`
- Validacao de tipos permitidos:
  - `image/jpeg`
  - `image/png`
  - `image/webp`
  - `video/mp4`
  - `video/webm`
  - `application/pdf`
- Limite padrao de 8 MB por anexo.
- Limite de 7 anexos por denuncia.
- Gravação dos arquivos em `FALACIDADAO_UPLOAD_DIR`.
- Metadados persistidos com nome original, tipo, categoria, tamanho, usuario e data.
- Controle de acesso:
  - cidadao acessa apenas anexos das proprias denuncias;
  - perfis administrativos acessam anexos de denuncias conforme permissao.
- Fallback local JSON tambem suporta anexos.
- Tela de denuncia passou a enviar imagens e videos para a API apos criar o protocolo.
- Checklist de deploy passou a exigir a tabela `api_report_attachments`.

## Arquivos principais

- `apps/api/src/server.js`
- `apps/api/sql/001_api_schema.sql`
- `apps/api/scripts/production-readiness.js`
- `apps/falacidadao-commercial-reference/index.html`
- `apps/falacidadao-commercial-reference/app.js`
- `tests/api-attachments-smoke.js`
- `tests/frontend-api-flow-smoke.js`
- `tests/audit-local.js`
- `.env.example`
- `package.json`

## Validacao executada

- `node --check apps/api/src/server.js`
- `node --check tests/api-attachments-smoke.js`
- `node --check tests/frontend-api-flow-smoke.js`
- `node --check apps/falacidadao-commercial-reference/app.js`
- `npm.cmd run test:prototype`
- `node apps/api/scripts/migrate-postgres.js`
- `npm.cmd run test:attachments`
- `npm.cmd run test:reports`
- `npm.cmd run test:frontend`
- `npm.cmd run test:deploy`
- `npm.cmd test`

## Resultado

Item 02 implementado e validado. O aplicativo ja aceita denuncia com anexos reais no fluxo API/PostgreSQL local.

## Observacao operacional

A tentativa de migrar via `npm.cmd run db:migrate` falhou por acesso negado ao arquivo `C:\Users\USER\.docker\config.json`. A migracao foi aplicada com sucesso pelo script direto `node apps/api/scripts/migrate-postgres.js`, usando a mesma conexao PostgreSQL local.
