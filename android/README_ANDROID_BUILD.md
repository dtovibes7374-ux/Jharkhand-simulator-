# JHARKHAND LIFE – Android Build & Google Play Export Guide

- **App Name**: JHARKHAND LIFE
- **Package ID**: `com.abhishagaming.jharkhandlife`
- **Version**: `1.0.0` (`versionCode = 1`)
- **Orientation**: Landscape fullscreen (`sensorLandscape`)
- **Runtime**: Hardware-accelerated Android WebView serving the bundled Vite/Three.js/React game **100% offline** via `androidx.webkit.WebViewAssetLoader` (`https://appassets.androidplatform.net/assets/www/index.html`)

## What Is Included
- `app/src/main/assets/www/` — pre-built offline game bundle (3D world, vehicles, NPCs, audio, UI, icons)
- `app/src/main/AndroidManifest.xml` — minimal permissions (`ACCESS_NETWORK_STATE`, optional `INTERNET`), OpenGL ES 3.0, `largeHeap="true"`, landscape fullscreen
- `app/src/main/java/com/abhishagaming/jharkhandlife/MainActivity.kt` — splash screen, immersive mode, `localStorage` flush on pause, hardware back button wired to in-game modal/pause stack with double-tap exit protection
- `app/src/main/res/mipmap-*` — generated adaptive launcher icons (`mdpi` through `xxxhdpi` + round + foreground safe zone) and `drawable/splash_logo.png`

## Option 0: Build Real APK on Your Phone (No PC Needed via GitHub Actions)
1. Push/sync this project to a free GitHub repository.
2. Open your repository on GitHub → **Actions** tab → **Build Android APK & Play Store AAB**.
3. Tap **Run workflow** (or wait for the automatic build on push).
4. Once green, download:
   - **`JHARKHAND-LIFE-DEBUG-APK`** (`app-debug.apk`) directly onto your Android phone and tap it to install.
   - **`JHARKHAND-LIFE-RELEASE-APK`** & **`JHARKHAND-LIFE-PLAY-AAB`** (`.aab` for Google Play Console).
5. *(Optional signing)* Add `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD` under **Settings → Secrets and variables → Actions** to automatically sign the release APK and AAB.

## Option 1: Build APK / AAB in Android Studio (Recommended)
1. Install **Android Studio** (JDK 17 + Android SDK 34 included).
2. Extract `jharkhand-life-android-project.zip` and choose **Open** → select the `android/` folder.
3. Let Gradle sync (Android Studio downloads dependencies and initializes the wrapper automatically).
4. **Debug APK** (quick phone install): **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
   - Output: `app/build/outputs/apk/debug/app-debug.apk`
5. **Signed Release APK / Play Store AAB**:
   - **Build → Generate Signed Bundle / APK...**
   - Choose **Android App Bundle (.aab)** for Google Play or **APK** for direct sideloading.
   - Create or select your `.jks` keystore and save it safely offline.
   - Select **release** build variant and finish.

## Option 2: Command-Line Build (After Generating Keystore)
```bash
# 1. Create a release keystore (once)
keytool -genkey -v -keystore release.keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias jharkhandlife

# 2. Configure signing
cp keystore.properties.example keystore.properties
# Edit keystore.properties with your real passwords

# 3. Build APK & AAB (Linux/macOS)
chmod +x build-android.sh
./build-android.sh release
```

Windows:
```cmd
build-android.bat release
```

## Google Play Internal Testing Steps
1. Sign in to **Google Play Console** → **Create App** (`JHARKHAND LIFE`, Game, Landscape).
2. Complete required store declarations (Content Rating, Privacy Policy, Data Safety — game saves locally on device).
3. Go to **Release → Testing → Internal testing → Create new release**.
4. Upload `app/build/outputs/bundle/release/app-release.aab`.
5. Add tester email addresses under the **Testers** tab and share the Play opt-in link.

## Syncing Future Web Game Updates Into Android
From the root web project directory:
```bash
npm run android:package
```
This rebuilds `dist/`, copies it into `android/app/src/main/assets/www/`, and regenerates `public/downloads/jharkhand-life-android-project.zip`.
