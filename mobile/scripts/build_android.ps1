$ErrorActionPreference = 'Stop'

$mobileRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$androidRoot = Join-Path $mobileRoot 'android'
$propertiesFile = Join-Path $androidRoot 'local.properties'

function Get-LocalProperty([string]$name) {
  if (-not (Test-Path -LiteralPath $propertiesFile)) {
    return $null
  }

  $line = Get-Content -LiteralPath $propertiesFile |
    Where-Object { $_ -match "^\s*$name\s*=" } |
    Select-Object -First 1
  if (-not $line) {
    return $null
  }

  $value = ($line -split '=', 2)[1].Trim()
  return $value.Replace('\\', '\')
}

$flutterCommand = Get-Command flutter -ErrorAction SilentlyContinue
$flutter = if ($flutterCommand) { $flutterCommand.Source } else {
  $flutterSdk = Get-LocalProperty 'flutter.sdk'
  if ($flutterSdk) {
    Join-Path $flutterSdk 'bin\flutter.bat'
  }
}

if (-not $flutter -or -not (Test-Path -LiteralPath $flutter)) {
  throw 'Flutter was not found. Add it to PATH or configure flutter.sdk in mobile\android\local.properties.'
}

$tempParent = [System.IO.Path]::GetTempPath()
if ($tempParent -match '[^\u0020-\u007e]') {
  $tempParent = Join-Path $env:SystemDrive 'md-build-temp'
}

$tempRoot = Join-Path $tempParent ('maria-deluxe-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tempRoot -Force | Out-Null
$buildExit = 1

try {
  & robocopy $mobileRoot $tempRoot /E `
    /XD (Join-Path $mobileRoot 'build') `
        (Join-Path $mobileRoot '.dart_tool') `
        (Join-Path $androidRoot '.gradle') `
        (Join-Path $mobileRoot 'ios\Flutter\ephemeral') `
    /NFL /NDL /NJH /NJS /NC /NS
  if ($LASTEXITCODE -ge 8) {
    throw "Failed to create the temporary build copy (robocopy exit code $LASTEXITCODE)."
  }

  Push-Location $tempRoot
  try {
    & $flutter pub get
    if ($LASTEXITCODE -ne 0) {
      throw "flutter pub get failed with exit code $LASTEXITCODE."
    }

    & $flutter build apk --release --split-per-abi --no-pub
    if ($LASTEXITCODE -ne 0) {
      throw "Flutter APK build failed with exit code $LASTEXITCODE."
    }

    & $flutter build apk --release --no-pub
    if ($LASTEXITCODE -ne 0) {
      throw "Flutter universal APK build failed with exit code $LASTEXITCODE."
    }

  } finally {
    Pop-Location
  }

  $apkDirectory = Join-Path $tempRoot 'build\app\outputs\flutter-apk'
  $apkFiles = @(Get-ChildItem -LiteralPath $apkDirectory -Filter '*-release.apk' -File)
  if ($apkFiles.Count -eq 0) {
    throw 'Flutter completed without producing any release APK files.'
  }
  if (-not (Test-Path -LiteralPath (Join-Path $apkDirectory 'app-release.apk'))) {
    throw 'Flutter completed without producing the universal installable APK.'
  }

  $sdkPath = $env:ANDROID_SDK_ROOT
  if (-not $sdkPath) {
    $sdkPath = $env:ANDROID_HOME
  }
  if (-not $sdkPath) {
    $sdkPath = Get-LocalProperty 'sdk.dir'
  }
  if (-not $sdkPath) {
    throw 'Android SDK path not found; configure sdk.dir or ANDROID_SDK_ROOT.'
  }

  $apksigner = Get-ChildItem -LiteralPath (Join-Path $sdkPath 'build-tools') `
    -Filter apksigner.bat -Recurse -File |
    Sort-Object FullName -Descending |
    Select-Object -First 1
  if (-not $apksigner) {
    throw 'Android build-tools apksigner was not found; install Android SDK build-tools.'
  }

  foreach ($apk in $apkFiles) {
    & $apksigner.FullName verify --verbose $apk.FullName
    if ($LASTEXITCODE -ne 0) {
      throw "APK signature verification failed for $($apk.Name)."
    }
  }

  $qrApk = $apkFiles |
    Where-Object { $_.Name -eq 'app-arm64-v8a-release.apk' } |
    Select-Object -First 1
  if (-not $qrApk) {
    throw 'Flutter did not produce the ARM64 APK used by the mobile QR link.'
  }
  $maxStaticAssetBytes = 25MB
  if ($qrApk.Length -gt $maxStaticAssetBytes) {
    throw "The ARM64 APK is $($qrApk.Length) bytes, above the 25 MiB static-hosting limit. It was not published to the QR download path."
  }

  $outputDirectory = Join-Path $mobileRoot 'build\release-artifacts'
  New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
  foreach ($apk in $apkFiles) {
    Copy-Item -LiteralPath $apk.FullName -Destination $outputDirectory -Force
  }

  $qrDownload = Join-Path $mobileRoot '..\public\downloads\maria-deluxe.apk'
  New-Item -ItemType Directory -Path (Split-Path -Parent $qrDownload) -Force | Out-Null
  Copy-Item -LiteralPath $qrApk.FullName -Destination $qrDownload -Force

  Get-ChildItem -LiteralPath $outputDirectory -File |
    Select-Object Name, Length, LastWriteTimeUtc |
    Format-Table -AutoSize
  Write-Host "QR download updated with the verified ARM64 APK: $qrDownload"

  Push-Location $tempRoot
  try {
    & $flutter build appbundle --release --no-pub
    if ($LASTEXITCODE -ne 0) {
      throw "Flutter AAB build failed with exit code $LASTEXITCODE. The verified APK and QR download are already available."
    }
  } finally {
    Pop-Location
  }

  $bundle = Join-Path $tempRoot 'build\app\outputs\bundle\release\app-release.aab'
  if (-not (Test-Path -LiteralPath $bundle)) {
    throw 'Flutter completed without producing the release Android App Bundle. The verified APK and QR download remain available.'
  }
  Copy-Item -LiteralPath $bundle -Destination $outputDirectory -Force

  $buildExit = 0
} finally {
  if (Test-Path -LiteralPath $tempRoot) {
    & $env:ComSpec /c "rmdir /s /q `"$tempRoot`""
    if ($LASTEXITCODE -ne 0) {
      throw "Could not remove temporary build directory: $tempRoot"
    }
  }
}

exit $buildExit
