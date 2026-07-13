# Step 09 - Store Submission Readiness

Date: 2026-07-09

## Scope

This step prepared the store submission package for Google Play and App Store Connect.

## Implemented

- Added app store listing draft.
- Added public privacy policy draft.
- Added data safety / app privacy mapping draft.
- Added signing and store assets checklist.
- Added automated store submission readiness test.
- Updated release checklist with the store submission package.

## Files

- `deploy/store-submission/store-listing.md`
- `deploy/store-submission/privacy-policy-public.md`
- `deploy/store-submission/data-safety.md`
- `deploy/store-submission/signing-and-assets.md`
- `tests/store-submission-readiness.js`
- `deploy/mobile-release-checklist.md`
- `package.json`

## Commands

Store submission readiness:

```bash
npm.cmd run test:store
```

## Validation

Commands executed successfully:

- `node --check tests/store-submission-readiness.js`
- `npm.cmd run test:store`
- `npm.cmd run test:mobile:release`
- `npm.cmd test`
- `npm.cmd run test:frontend`
- `npm.cmd run test:deploy`
- `npm.cmd run test:ops`

## Pending Before Real Submission

The package is ready as a pre-submission kit, but not yet ready for final store upload.

Required real values:

- public privacy policy HTTPS URL;
- support URL;
- reviewer test account;
- Android upload key;
- Android feature graphic;
- Android screenshots;
- iOS screenshots;
- final content rating answers;
- final Google Play Data Safety answers;
- final App Store privacy answers;
- legal/privacy approval of the published policy and declarations.

## Notes

The files intentionally include `TODO_` markers so the remaining business/legal/store-console work is visible and auditable.

Store policies and console forms can change. The final answers must be reviewed inside Google Play Console and App Store Connect at submission time.

## Status

Step 09 is complete for store submission readiness.

The next recommended step is Step 10: production launch cutover plan, including final domain, real SMTP, real secrets, public privacy policy deployment, Android signing, and store-console submission execution.
