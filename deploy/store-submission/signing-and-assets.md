# Fala Cidadao - Signing and Store Assets

Date: 2026-07-09

## Android Signing

Required before Google Play submission:

- Google Play Console account.
- App signing configured.
- Upload key generated and stored securely.
- Release AAB generated from the final production configuration.

Never commit signing keys, keystore passwords or Play Console credentials to the repository.

Recommended local file names, kept outside version control:

- `falacidadao-upload-key.jks`
- `keystore.properties`

## Android Build Commands

```bash
cd apps/falacidadao-mobile
npm.cmd run sync
npm.cmd run bundle:android:release
```

Expected artifact:

```text
apps/falacidadao-mobile/android/app/build/outputs/bundle/release/app-release.aab
```

## iOS Signing

Required before App Store submission:

- Apple Developer account.
- macOS with Xcode.
- Bundle identifier: `br.com.jornaldeuberaba.falacidadao`
- Signing certificate.
- Provisioning profile.
- App Store Connect app record.

## iOS Build Commands

```bash
cd apps/falacidadao-mobile
npm install
npm run sync
npm run ios
```

Then archive and upload from Xcode.

## Store Assets

Prepare:

- App icon
- Android feature graphic, 1024 x 500
- Phone screenshots
- Tablet screenshots, if supporting tablets
- App Store screenshots for required device families
- Optional preview video

## Screenshot Plan

Capture the following screens from a production-like build:

- Splash/opening
- Citizen home
- Login
- New report
- Protocol/follow-up
- LGPD preferences
- Admin/dashboard screen, only if store positioning allows showing administrative functionality

## Pending

- TODO_ANDROID_UPLOAD_KEY
- TODO_ANDROID_FEATURE_GRAPHIC
- TODO_ANDROID_SCREENSHOTS
- TODO_IOS_SCREENSHOTS
- TODO_FINAL_PRIVACY_POLICY_URL
- TODO_SUPPORT_URL
- TODO_REVIEWER_TEST_ACCOUNT
