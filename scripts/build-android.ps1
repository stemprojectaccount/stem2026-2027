# Builds the Android app (Capacitor 8, target API 36).
#
#   npm run build:android             -> test build: release/SmartStudy-<ver>-debug.apk,
#                                        AI server = this computer on Wi-Fi (http://<LAN IP>:3000)
#   npm run build:android:release     -> Google Play + public builds (signed with the upload key):
#                                        release/SmartStudy-<ver>.aab  (upload this to Google Play)
#                                        release/SmartStudy-<ver>.apk  (direct download / sideload)
#                                        AI server = https://smartstudyquest.ai.studio
#
# Options: -ApiBase <url> overrides the AI server; -ToolsDir points at JDK/SDK/Node.
param(
  [switch]$Release,
  [string]$ApiBase = "",
  [string]$ToolsDir = "C:\Users\Admin\android-build"
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$PublicServer = "https://smartstudyquest.ai.studio"

if (-not $ApiBase) {
  if ($Release) {
    $ApiBase = $PublicServer
  } else {
    $ip = Get-NetIPAddress -AddressFamily IPv4 |
      Where-Object { $_.IPAddress -notmatch '^(127|169\.254|172\.)' -and $_.PrefixOrigin -ne 'WellKnown' } |
      Select-Object -First 1 -ExpandProperty IPAddress
    $ApiBase = "http://${ip}:3000"
  }
}
if ($Release -and -not (Test-Path "$root\android\keystore.properties")) {
  throw "android\keystore.properties is missing: the release build needs the upload key."
}

# Capacitor 8 needs Node 22+ and JDK 21+; portable copies live in $ToolsDir
$env:PATH = "$ToolsDir\node22;$env:PATH"
$env:JAVA_HOME = "$ToolsDir\jdk21"
$env:ANDROID_HOME = "$ToolsDir\sdk"
$version = (Get-Content "$root\package.json" -Raw | ConvertFrom-Json).version

Write-Host "1/4 Web build for Android (AI server: $ApiBase)"
Push-Location $root
try {
  $env:VITE_API_BASE = $ApiBase
  # Windows can keep freshly written files locked for a moment (antivirus scan): retry
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    npx vite build --outDir dist-android --emptyOutDir
    if ($LASTEXITCODE -eq 0) { break }
    if ($attempt -eq 3) { throw "vite build failed" }
    Write-Host "   Web build failed (attempt $attempt), retrying in 5s..."
    Start-Sleep 5
  }
  Remove-Item Env:VITE_API_BASE

  Write-Host "2/4 Copying web files into the Android project"
  npx cap sync android
  if ($LASTEXITCODE -ne 0) { throw "cap sync failed" }
} finally { Pop-Location }

# Gradle/Java cannot handle the Vietnamese characters in the project path,
# so the project is mapped to a temporary drive letter for the build.
Write-Host "3/4 Gradle build"
$existing = (subst) | Where-Object { $_ -like "*=> $root" } | Select-Object -First 1
$mapped = $false
if ($existing) {
  $drive = $existing.Substring(0, 2)
} else {
  $drive = @('S:','T:','U:','W:','X:') | Where-Object { -not (Test-Path "$_\") } | Select-Object -First 1
  subst $drive $root
  $mapped = $true
}
try {
  Push-Location "$drive\android"
  if ($Release) { .\gradlew.bat bundleRelease assembleRelease --no-daemon }
  else { .\gradlew.bat assembleDebug --no-daemon }
  if ($LASTEXITCODE -ne 0) { throw "gradle build failed" }
  Pop-Location
} finally {
  if ($mapped) { subst $drive /D }
}

Write-Host "4/4 Copying the output"
New-Item -ItemType Directory -Force "$root\release" | Out-Null
$out = "$root\android\app\build\outputs"
if ($Release) {
  Copy-Item "$out\bundle\release\app-release.aab" "$root\release\SmartStudy-$version.aab" -Force
  Copy-Item "$out\apk\release\app-release.apk" "$root\release\SmartStudy-$version.apk" -Force
  Write-Host "Done: release\SmartStudy-$version.aab (Google Play) and release\SmartStudy-$version.apk (direct download)"
} else {
  Copy-Item "$out\apk\debug\app-debug.apk" "$root\release\SmartStudy-$version-debug.apk" -Force
  Write-Host "Done: release\SmartStudy-$version-debug.apk"
}
