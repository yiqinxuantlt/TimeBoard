$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$buildRoot = Join-Path $env:LOCALAPPDATA "TimeBoardBuild"
$sdkRoot = Join-Path $buildRoot "android-sdk"
$jdkRoot = Join-Path $buildRoot "jdk21"
$gradleBat = Join-Path $buildRoot "gradle-8.14.3\bin\gradle.bat"

$java = Get-ChildItem -Path $jdkRoot -Filter java.exe -Recurse |
  Where-Object { $_.FullName -match "\\bin\\java\.exe$" } |
  Select-Object -First 1

if (-not $java) {
  throw "JDK 21 was not found under $jdkRoot. Build the APK once through Codex or install JDK 21."
}

if (-not (Test-Path $sdkRoot)) {
  throw "Android SDK was not found under $sdkRoot. Build the APK once through Codex or install Android SDK."
}

if (-not (Test-Path $gradleBat)) {
  throw "Gradle was not found under $buildRoot. Build the APK once through Codex or install Gradle 8.14.3."
}

$javaHome = Split-Path (Split-Path $java.FullName -Parent) -Parent
$env:JAVA_HOME = $javaHome
$env:ANDROID_HOME = $sdkRoot
$env:ANDROID_SDK_ROOT = $sdkRoot
$env:Path = "$javaHome\bin;$sdkRoot\platform-tools;$env:Path"

Set-Location $projectRoot
npm run android:sync
if ($LASTEXITCODE -ne 0) {
  throw "Capacitor sync failed with exit code $LASTEXITCODE."
}

Set-Location (Join-Path $projectRoot "android")
& $gradleBat assembleDebug --no-daemon
if ($LASTEXITCODE -ne 0) {
  throw "Gradle assembleDebug failed with exit code $LASTEXITCODE."
}

$apkPath = Join-Path $projectRoot "android\app\build\outputs\apk\debug\app-debug.apk"
Write-Host "APK generated: $apkPath"
