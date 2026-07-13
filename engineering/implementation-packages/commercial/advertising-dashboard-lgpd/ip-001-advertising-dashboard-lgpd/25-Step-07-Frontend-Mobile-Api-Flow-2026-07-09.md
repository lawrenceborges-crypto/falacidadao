# Step 07 - Frontend and Mobile API Flow

Date: 2026-07-09

## Scope

This step connected the frontend/mobile client flow to the PostgreSQL-backed API and validated the main user journey end to end.

## Implemented

- Public client loads advertisements from the API.
- Advertisement rendering now filters by screen, status, and period.
- Advertisement impressions are sent to the API.
- Advertisement clicks are sent to the API.
- Citizen signup now calls `/auth/register`.
- API registration now returns a pending confirmation token.
- E-mail confirmation screen now calls `/auth/email-confirmation/confirm`.
- Citizen login remains connected to `/auth/login`.
- LGPD preferences remain connected to `/users/me/marketing-consents`.
- Admin login refreshes real advertisements from `/admin/advertisements`.
- Admin dashboard can load real summary data from `/admin/dashboard/summary`.
- Advertisement activation/pause can persist through the API.
- Android and iOS Capacitor projects were synchronized with the updated web client.

## Files

- `apps/falacidadao-commercial-reference/app.js`
- `apps/falacidadao-mobile/android/app/src/main/assets/public/app.js`
- `apps/falacidadao-mobile/ios/App/App/public/app.js`
- `apps/api/src/server.js`
- `apps/api/src/email-service.js`
- `tests/frontend-api-flow-smoke.js`
- `tests/audit-local.js`
- `package.json`

## Commands

Frontend/API flow:

```bash
npm.cmd run test:frontend
```

Mobile sync:

```bash
cd apps/falacidadao-mobile
npm.cmd run sync
```

## Validation

Commands executed successfully:

- `node --check apps/api/src/server.js`
- `node --check apps/api/src/email-service.js`
- `node --check apps/falacidadao-commercial-reference/app.js`
- `node --check tests/frontend-api-flow-smoke.js`
- `npm.cmd run test:frontend`
- `npm.cmd test`
- `npm.cmd run test:api:pg`
- `npm.cmd run test:permissions`
- `npm.cmd run test:email`
- `npm.cmd run test:ops`
- `npm.cmd run test:deploy`
- `npm.cmd run backup:db`
- `npm.cmd run sync` inside `apps/falacidadao-mobile`

## Mobile Notes

Capacitor synchronized the updated web app into Android and iOS.

The Windows environment cannot complete native iOS dependency installation because CocoaPods and Xcode are not available. The iOS project files were still updated, but final iOS build validation must run on macOS.

## Backup Note

The local Docker Engine remained blocked by Windows permissions for SQL dump generation. The backup command used the PostgreSQL JSON fallback successfully:

- `backups/falacidadao-2026-07-09T15-53-24-371Z.json`

## Status

Step 07 is complete for frontend/mobile API integration and local end-to-end validation.

The next recommended step is Step 08: production build and release packaging, including Android APK/AAB validation and iOS build validation on macOS.
