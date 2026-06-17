# Configuracion inicial en PC nueva con Android Studio (Meerkat 2024.3+ recomendado).
# Uso: .\scripts\setup-android-studio.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

Write-Host @"

=== Hotel Las Velas - Setup Android Studio ===

Requisitos en esta PC:
  - Android Studio Meerkat (2024.3.1) o mas reciente
  - JDK 17 (Android Studio lo incluye)
  - Node.js 18+
  - ~15 GB libres en disco

"@ -ForegroundColor Cyan

Write-Host "1/3 npm install..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if (-not (Test-Path "android\gradlew.bat")) {
    Write-Host "2/3 expo prebuild (genera carpeta android)..." -ForegroundColor Yellow
    npx expo prebuild --platform android
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} else {
    Write-Host "2/3 Carpeta android OK (omitido prebuild)" -ForegroundColor Green
}

Write-Host "3/3 Listo." -ForegroundColor Green
Write-Host @"

Siguiente en Android Studio:
  1. File -> Open -> selecciona la carpeta: android\
  2. Espera Gradle Sync (usa Gradle wrapper 9.3.1)
  3. Settings -> Build -> Gradle -> JDK 17

Para generar APK sin abrir Studio:
  .\scripts\build-apk-release.ps1

APK release (firma debug, valido para pruebas):
  android\app\build\outputs\apk\release\app-release.apk

Para APK firmado produccion:
  Android Studio -> Build -> Generate Signed App Bundle / APK

"@ -ForegroundColor White
