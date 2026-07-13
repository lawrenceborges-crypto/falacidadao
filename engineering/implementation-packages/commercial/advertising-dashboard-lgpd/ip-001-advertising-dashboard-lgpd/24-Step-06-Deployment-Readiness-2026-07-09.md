# Step 06 - Deployment Readiness

Date: 2026-07-09

## Scope

This step prepared the API to be checked and operated in a real server environment before public deployment.

## Implemented

- Added production deployment readiness check.
- Added validation that production configuration can start only with safe settings.
- Added PostgreSQL schema presence check for required API tables.
- Added production environment example.
- Added Nginx HTTPS reverse proxy example.
- Added systemd service example to keep the API running permanently on Linux.
- Added deploy test command.
- Updated API README with deploy sequence.

## Files

- `apps/api/scripts/production-readiness.js`
- `tests/deploy-readiness-smoke.js`
- `deploy/api.production.env.example`
- `infrastructure/nginx/falacidadao-api.conf`
- `infrastructure/systemd/falacidadao-api.service`
- `apps/api/README.md`
- `package.json`

## Commands

Deploy readiness:

```bash
npm.cmd run deploy:check
```

Automated test:

```bash
npm.cmd run test:deploy
```

## Validation

Commands executed successfully:

- `node --check apps/api/scripts/production-readiness.js`
- `node --check tests/deploy-readiness-smoke.js`
- `npm.cmd run test:deploy`
- `npm.cmd run test:ops`
- `npm.cmd test`
- `npm.cmd run test:api:pg`
- `npm.cmd run test:permissions`
- `npm.cmd run test:email`

## Operational Notes

The API is now ready to be validated before production startup.

The following values still need to be replaced by real production values:

- final public domain;
- real PostgreSQL production connection string;
- real token secret;
- real SMTP credentials;
- final HTTPS certificate paths;
- final Linux deployment path and service user.

## Status

Step 06 is complete for deployment readiness.

The next recommended step is Step 07: connect the frontend/mobile clients to the API URL and validate the complete user journey against the PostgreSQL-backed API.
