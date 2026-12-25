#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-debug}"

if ! command -v java >/dev/null 2>&1; then
  echo "Error: Java (JDK 17+) is required. Install Android Studio or OpenJDK 17."
  exit 1
fi

if [ -z "${ANDROID_HOME:-}" ] && [ -z "${ANDROID_SDK_ROOT:-}" ]; then
  echo "Warning: ANDROID_HOME / ANDROID_SDK_ROOT not set. Open this folder in Android Studio to install SDK 34."
fi

GRADLE_CMD="gradle"
if [ -x "./gradlew" ]; then
  GRADLE_CMD="./gradlew"
elif ! command -v gradle >/dev/null 2>&1; then
  echo "Error: Open the 'android/' folder in Android Studio (it will generate the Gradle wrapper automatically) or install Gradle 8.7+."
  exit 1
fi

if [ "$MODE" = "release" ]; then
  echo "Building release APK and Play Store AAB..."
  $GRADLE_CMD assembleRelease bundleRelease
  echo ""
  echo "Outputs:"
  echo "  APK: app/build/outputs/apk/release/"
  echo "  AAB: app/build/outputs/bundle/release/"
else
  echo "Building debug APK..."
  $GRADLE_CMD assembleDebug
  echo ""
  echo "Output:"
  echo "  APK: app/build/outputs/apk/debug/app-debug.apk"
fi
