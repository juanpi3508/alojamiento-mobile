# Inicia el servidor para probar con Expo Go (sin Android Studio).
# 1. Instala "Expo Go" en tu teléfono desde Play Store.
# 2. Ejecuta este script y escanea el QR con Expo Go.

Set-Location $PSScriptRoot\..

Write-Host "Iniciando Expo en http://localhost:8082 ..." -ForegroundColor Cyan
Write-Host "Si el QR no conecta, usa: npx expo start --tunnel" -ForegroundColor Yellow

npx expo start --port 8082
