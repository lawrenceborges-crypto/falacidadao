# Fala Cidadao - Mobile Release Checklist

Date: 2026-07-09

## Before Building

1. Replace the API URL in `apps/falacidadao-commercial-reference/runtime-config.js`.
2. Use the production example in `deploy/mobile.runtime-config.production.example.js`.
3. Confirm the API is available through HTTPS.
4. Run the API checks:

```bash
npm.cmd run test:deploy
npm.cmd run test:frontend
```

5. Run the mobile release check:

```bash
npm.cmd run test:mobile:release
```

6. Sync native projects:

```bash
cd apps/falacidadao-mobile
npm.cmd run sync
```

## Android Debug Build

```bash
cd apps/falacidadao-mobile
npm.cmd run build:android:debug
```

Expected output:

```text
apps/falacidadao-mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

## Android Release Build

Unsigned release APK:

```bash
cd apps/falacidadao-mobile
npm.cmd run build:android:release
```

Release bundle for Google Play:

```bash
cd apps/falacidadao-mobile
npm.cmd run bundle:android:release
```

Expected output:

```text
apps/falacidadao-mobile/android/app/build/outputs/bundle/release/app-release.aab
```

For Google Play, configure signing in Android Studio or through a secure CI/CD secret store.

## iOS Build

iOS must be built on macOS with Xcode and CocoaPods.

```bash
cd apps/falacidadao-mobile
npm install
npm run sync
npm run ios
```

Then in Xcode:

1. Select the Apple Developer team.
2. Configure bundle identifier `br.com.jornaldeuberaba.falacidadao`.
3. Set signing certificate and provisioning profile.
4. Archive the app.
5. Upload to TestFlight/App Store Connect.

## Store Metadata Still Needed

- Final app description.
- Privacy policy public URL.
- Support URL.
- Screenshots for phone and tablet sizes.
- Android feature graphic.
- App category.
- Content rating questionnaire.
- Data safety form.
- LGPD/privacy declarations.

## Store Submission Package

Prepared files:

```text
deploy/store-submission/store-listing.md
deploy/store-submission/privacy-policy-public.md
deploy/store-submission/data-safety.md
deploy/store-submission/signing-and-assets.md
```

Validation:

```bash
npm.cmd run test:store
```

These files are pre-submission drafts. Replace every `TODO_` item and review the final answers inside Google Play Console and App Store Connect before submitting.
