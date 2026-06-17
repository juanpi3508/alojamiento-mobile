# Genera APK release (incluye bundle JS). Requiere JDK 17 y Android SDK.
# Salida: android\app\build\outputs\apk\release\app-release.apk

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

Write-Host "==> Instalando dependencias..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if (-not (Test-Path "android\gradlew.bat")) {
    Write-Host "==> Generando proyecto Android (prebuild)..." -ForegroundColor Cyan
    npx expo prebuild --platform android
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "==> Compilando APK release (puede tardar varios minutos)..." -ForegroundColor Cyan
Push-Location android
try {
    .\gradlew.bat assembleRelease --no-daemon
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
    Pop-Location
}

$apk = Resolve-Path "android\app\build\outputs\apk\release\app-release.apk" -ErrorAction SilentlyContinue
if ($apk) {
    Write-Host ""
    Write-Host "APK listo:" -ForegroundColor Green
    Write-Host $apk.Path
} else {
    Write-Host "Build terminado. Busca el APK en android\app\build\outputs\apk\release\" -ForegroundColor Yellow
}
