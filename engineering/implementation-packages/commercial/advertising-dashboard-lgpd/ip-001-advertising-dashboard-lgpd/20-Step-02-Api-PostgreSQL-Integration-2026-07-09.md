# Etapa 02 - API Conectada ao PostgreSQL

Data: 09/07/2026

## Objetivo

Fazer a API usar PostgreSQL como persistencia principal quando `DATABASE_URL` estiver configurado, mantendo `db.json` como fallback local.

## Implementado

- `apps/api/src/server.js` agora detecta `DATABASE_URL`.
- Quando `DATABASE_URL` existe, a API usa PostgreSQL via `pg`.
- Quando `DATABASE_URL` nao existe, a API continua usando `apps/api/data/db.json`.
- Rotas conectadas ao PostgreSQL:
  - `GET /health`
  - `POST /auth/login`
  - `POST /auth/register`
  - `POST /auth/email-confirmation/confirm`
  - `GET /users/me/marketing-consents`
  - `PUT /users/me/marketing-consents`
  - `GET /advertisements/serve`
  - `POST /advertisements/:id/impressions`
  - `POST /advertisements/:id/clicks`
  - `GET /admin/advertisements`
  - `POST /admin/advertisements`
  - `PATCH /admin/advertisements/:id`
  - `GET /admin/dashboard/summary`
- Teste especifico criado em `tests/api-postgres-smoke.js`.
- Scripts adicionados:
  - `npm run api:pg`
  - `npm run test:api:pg`

## Validacao executada

```bash
npm.cmd test
npm.cmd run test:api:pg
```

Resultado:

- Auditoria local aprovada.
- API smoke test com `db.json` aprovada.
- API PostgreSQL smoke test aprovada.

Confirmacao direta no banco apos teste:

```text
api_marketing_consents: 1+
api_advertisements: 2+
api_advertisement_impressions: 1+
api_advertisement_clicks: 1+
```

## Como executar a API com PostgreSQL

```bash
cd C:\Users\USER\Documents\falacidadao
npm.cmd run api:pg
```

## Como testar

```bash
npm.cmd run test:api:pg
```

## Criterio para seguir para etapa 03

Etapa 02 concluida quando:

- login administrativo funciona lendo do PostgreSQL;
- LGPD salva no PostgreSQL;
- anuncio novo salva no PostgreSQL;
- impressao e clique salvam no PostgreSQL com idempotencia;
- `npm.cmd run test:api:pg` passa.

Status: concluida.
