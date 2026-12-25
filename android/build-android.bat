@echo off
setlocal
set MODE=%1
if "%MODE%"=="" set MODE=debug

where java >nul 2>nul
if errorlevel 1 (
  echo Error: Java (JDK 17+) is required. Install Android Studio or OpenJDK 17.
  exit /b 1
)

set GRADLE_CMD=gradle
if exist gradlew.bat set GRADLE_CMD=gradlew.bat

if /i "%MODE%"=="release" (
  echo Building release APK and Play Store AAB...
  call %GRADLE_CMD% assembleRelease bundleRelease
  echo.
  echo Outputs:
  echo   APK: app\build\outputs\apk\release\
  echo   AAB: app\build\outputs\bundle\release\
) else (
  echo Building debug APK...
  call %GRADLE_CMD% assembleDebug
  echo.
  echo Output:
  echo   APK: app\build\outputs\apk\debug\app-debug.apk
)
