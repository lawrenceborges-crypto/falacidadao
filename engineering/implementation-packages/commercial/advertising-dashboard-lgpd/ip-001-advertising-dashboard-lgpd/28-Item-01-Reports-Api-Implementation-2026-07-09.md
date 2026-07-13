# Item 01 - Reports API Implementation

Date: 2026-07-09

## Scope

Implemented real API persistence for citizen reports/protocols, including citizen creation, citizen follow-up messages, admin listing, admin status updates, and admin replies.

## Implemented Endpoints

- `POST /reports`
- `GET /reports/my`
- `GET /reports/:idOrProtocol`
- `GET /reports/:idOrProtocol/messages`
- `POST /reports/:idOrProtocol/messages`
- `GET /admin/reports`
- `PATCH /admin/reports/:idOrProtocol/status`

## Behavior

- Citizen must be authenticated to create a report.
- Report receives a generated protocol in the format `#FC-YYYY-000000`.
- Report is persisted in PostgreSQL and JSON fallback.
- Initial report text is saved as the first conversation message.
- Citizen can list only own reports.
- Citizen can read own report details and messages.
- Citizen can add follow-up messages.
- Admin profiles with report permissions can list reports.
- Admin profiles with write permission can update report status and add an answer.
- Frontend report submission now calls the real API.
- Citizen reply screen now posts messages to the API when authenticated.
- ERP/admin reply form now updates report status and message through the API when authenticated.
- Capacitor Android/iOS assets were synchronized after frontend changes.

## Database

Updated API schema:

- `api_reports.user_id`
- `api_reports.description`
- `api_reports.identity_type`
- `api_reports.created_by_name`
- `api_reports.updated_at`
- `api_report_messages`

Indexes:

- `idx_api_reports_user_date`
- `idx_api_report_messages_report_date`

## Files

- `apps/api/src/server.js`
- `apps/api/sql/001_api_schema.sql`
- `apps/api/sql/002_seed_api_data.sql`
- `apps/api/scripts/migrate-postgres.js`
- `apps/api/scripts/production-readiness.js`
- `apps/falacidadao-commercial-reference/index.html`
- `apps/falacidadao-commercial-reference/app.js`
- `apps/falacidadao-mobile/android/app/src/main/assets/public/app.js`
- `apps/falacidadao-mobile/ios/App/App/public/app.js`
- `tests/api-reports-smoke.js`
- `tests/frontend-api-flow-smoke.js`
- `tests/audit-local.js`
- `package.json`

## Commands

Migration:

```bash
node apps/api/scripts/migrate-postgres.js
```

Specific validation:

```bash
npm.cmd run test:reports
```

## Validation

Commands executed successfully:

- `node --check apps/api/src/server.js`
- `node --check apps/api/scripts/migrate-postgres.js`
- `node --check tests/api-reports-smoke.js`
- `node --check apps/api/scripts/production-readiness.js`
- `node --check apps/falacidadao-commercial-reference/app.js`
- `node apps/api/scripts/migrate-postgres.js`
- `npm.cmd run test:reports`
- `npm.cmd run sync` inside `apps/falacidadao-mobile`
- `npm.cmd test`
- `npm.cmd run test:api:pg`
- `npm.cmd run test:frontend`
- `npm.cmd run test:permissions`
- `npm.cmd run test:email`
- `npm.cmd run test:deploy`
- `npm.cmd run test:mobile:release`
- `npm.cmd run test:ops`
- `npm.cmd run test:store`

## Status

Item 01 is complete.

Remaining related work:

- Item 02: real media/file upload for report attachments.
- Later: password recovery, account deletion/export, admin user management, ad client management, notifications, audit logs, and rate limiting.
