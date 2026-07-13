# Step 05 - Operational Readiness

Date: 2026-07-09

## Scope

This step prepared the API for safer operational startup by adding production configuration checks, explicit CORS configuration, environment file loading, and a database backup command.

## Implemented

- Added `.env` loading for the API runtime.
- Added production startup validation:
  - `DATABASE_URL` is required in production.
  - `FALACIDADAO_TOKEN_SECRET` must be explicitly configured and cannot use the local default.
  - `EMAIL_DEMO_MODE=true` is rejected in production.
  - `SMTP_HOST` and `SMTP_FROM` are required in production.
  - `CORS_ORIGIN` must be restricted in production.
- Replaced unrestricted default response CORS handling with configurable origin handling.
- Added operational smoke test for production configuration.
- Added `backup:db` command.
- Added PostgreSQL backup fallback:
  - First tries SQL dump through Docker.
  - If local Docker access is blocked, creates a JSON backup through the PostgreSQL connection.

## Files

- `apps/api/src/env.js`
- `apps/api/src/config.js`
- `apps/api/src/server.js`
- `apps/api/scripts/backup-postgres.js`
- `tests/ops-config-smoke.js`
- `.env.example`
- `package.json`

## Validation

Commands executed successfully:

- `node --check apps/api/src/env.js`
- `node --check apps/api/src/config.js`
- `node --check apps/api/scripts/backup-postgres.js`
- `node --check tests/ops-config-smoke.js`
- `node --check apps/api/src/server.js`
- `npm.cmd test`
- `npm.cmd run test:api:pg`
- `npm.cmd run test:permissions`
- `npm.cmd run test:email`
- `npm.cmd run test:ops`
- `npm.cmd run backup:db`

## Backup Result

The local Windows environment blocked Docker Engine access during `pg_dump`:

- `Acesso negado`
- `permission denied while trying to connect to the docker API`

The backup command continued through the PostgreSQL fallback and generated a JSON backup successfully:

- `backups/falacidadao-2026-07-09T15-40-24-467Z.json`

## Status

Step 05 is complete for local operational readiness.

Remaining before a real public production launch:

- Configure real production secrets in the hosting environment.
- Configure a real SMTP provider.
- Configure the final public domain in `CORS_ORIGIN`.
- Run a production deployment behind HTTPS.
- Validate a real SQL backup in the production infrastructure, where Docker or native `pg_dump` access is available.
