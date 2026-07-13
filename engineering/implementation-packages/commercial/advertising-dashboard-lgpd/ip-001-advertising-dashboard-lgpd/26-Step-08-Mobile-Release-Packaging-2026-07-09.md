# Step 08 - Mobile Release Packaging

Date: 2026-07-09

## Scope

This step prepared Android/iOS release packaging and added automated checks for mobile release readiness.

## Implemented

- Added runtime API configuration file for the web/mobile client.
- Added production runtime-config example for mobile release.
- Updated the app to read API URL from runtime config before falling back to local development.
- Hardened Android release manifest:
  - `android:allowBackup="false"`
  - `android:usesCleartextTraffic="false"`
- Added Android build scripts:
  - debug APK
  - release APK
  - release AAB
- Added mobile release readiness test.
- Added release checklist for Android/iOS store preparation.
- Updated mobile README with build commands and release instructions.
- Synced Capacitor projects after web changes.

## Files

- `apps/falacidadao-commercial-reference/app.js`
- `apps/falacidadao-commercial-reference/index.html`
- `apps/falacidadao-commercial-reference/runtime-config.js`
- `deploy/mobile.runtime-config.production.example.js`
- `deploy/mobile-release-checklist.md`
- `apps/falacidadao-mobile/package.json`
- `apps/falacidadao-mobile/README.md`
- `apps/falacidadao-mobile/android/app/src/main/AndroidManifest.xml`
- `tests/mobile-release-readiness.js`
- `tests/audit-local.js`
- `package.json`

## Commands Added

Root:

```bash
npm.cmd run test:mobile:release
```

Mobile package:

```bash
npm.cmd run build:android:debug
npm.cmd run build:android:release
npm.cmd run bundle:android:release
```

## Validation

Commands executed successfully:

- `node --check tests/mobile-release-readiness.js`
- `node --check apps/falacidadao-commercial-reference/app.js`
- `node --check apps/falacidadao-commercial-reference/runtime-config.js`
- `npm.cmd run sync` inside `apps/falacidadao-mobile`
- `npm.cmd run test:mobile:release`
- `npm.cmd test`
- `npm.cmd run test:frontend`
- `npm.cmd run test:deploy`

## Android Build Attempt

Command attempted:

```bash
cd apps/falacidadao-mobile
npm.cmd run build:android:debug
```

Result:

The project build started, but Gradle Wrapper tried to download `gradle-8.2.1-all.zip` and the local environment blocked the connection:

```text
java.net.SocketException: Permission denied: connect
```

This is an environment/network restriction, not an application source error.

To complete the APK/AAB build, run the same command on a machine with Android Studio installed and Gradle Wrapper network access, or preinstall/cache Gradle 8.2.1 locally.

## iOS Note

Capacitor sync updated the iOS project files, but final iOS packaging requires macOS with Xcode and CocoaPods.

## Status

Step 08 is complete for release readiness and packaging preparation.

Pending external build validation:

- Android APK/AAB generation in an environment with Gradle available.
- iOS archive/TestFlight validation on macOS.

The next recommended step is Step 09: store submission readiness, including screenshots, privacy policy URL, data safety answers, app description, support URL, and signing credentials.
