# EarnReferIndia Owner Android

This is the Android WebView container for the existing EarnReferIndia Owner Control Panel. It does not embed Owner credentials, service-role keys, bot tokens, or other backend secrets.

## Build

The GitHub Actions workflow at `.github/workflows/build-apk.yml` installs Java 17, Gradle 8.9, Android SDK Platform 35 and Build Tools 35.0.0, then runs `gradle --no-daemon clean assembleDebug`. It verifies the APK package ID and uploads a 14-day debug artifact named `EarnReferIndia-Owner-0.2.3-debug-apk`.

## App details

- Application ID: `in.earnreferindia.owner`
- Version: `0.2.3-preview` (versionCode 5)
- Minimum Android: API 23
- Compile/target SDK: 35
- Owner panel only; Customer and Worker apps remain separate deliverables.
- Debug APK only. A production release requires the Owner's private signing keystore and credentials, which are not included.

## Security and release status

The WebView must load only the explicitly trusted HTTPS Owner origin. External HTTPS, telephone and email links are routed outside the WebView; cleartext HTTP is blocked; SSL errors are rejected. JavaScript and DOM storage are enabled for the existing web panel, while file/content access, mixed content, pop-ups and third-party cookies are disabled.

A successful build and device installation are not claimed until the CI run and device test pass.
