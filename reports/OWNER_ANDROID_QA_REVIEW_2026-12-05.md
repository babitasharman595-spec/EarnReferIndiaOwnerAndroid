# Owner Android Source QA Review — 2026-12-05

## Scope reviewed
- `app/src/main/java/in/earnreferindia/owner/MainActivity.java`
- `app/src/main/AndroidManifest.xml`
- `app/build.gradle`
- Root Gradle settings and properties
- `.github/workflows/build-owner-apk.yml`

## Findings
- Android application module exists with application ID `in.earnreferindia.owner`, version `0.2.3-preview`, versionCode 5, minSdk 23, compile/target SDK 35.
- Launcher activity opens a panel chooser and loads the three existing HTTPS Vercel panel origins in a WebView.
- Cleartext traffic is disabled, SSL errors are cancelled, file/content access is disabled, mixed content is blocked, and external HTTPS/tel/mailto links are routed outside the WebView.
- The Owner APK workflow is configured to install Java 17, Gradle 8.9 and Android SDK 35, build a debug APK, calculate SHA-256, and upload a 14-day artifact.
- No CI run was found for the Owner APK workflow at the time of this review. Therefore APK compilation, artifact creation, install, and device login are NOT yet verified.
- This is a WebView container for the existing web panel, not an independently implemented native Owner UI.
- Customer and Worker Android application source trees are not present in this Owner branch.

## Release gates still open
1. Run the Owner APK workflow and inspect the actual build logs and artifact.
2. Install on a test Android device and test Owner login, navigation, back handling, network errors, and session behavior.
3. Verify the live Owner panel's role authorization and all Owner functions against a disposable test record.
4. Do not promote to production or merge into `main` until the source review and deployment impact are approved.
5. Do not place signing keys, passwords, API keys, or Telegram tokens in this repository.

## Safety
No production deployment, database mutation, user deletion, paid service activation, or public release was performed by this review.
