$ErrorActionPreference = 'Stop'

$mobileRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$propertiesFile = Join-Path $mobileRoot 'android\local.properties'
$sdkLine = Get-Content -LiteralPath $propertiesFile |
  Where-Object { $_ -match '^\s*sdk\.dir\s*=' } |
  Select-Object -First 1
if (-not $sdkLine) {
  throw 'sdk.dir is missing from mobile\android\local.properties.'
}

$backslash = [string][char]92
$sdkRoot = (($sdkLine -split '=', 2)[1].Trim()).Replace($backslash + $backslash, $backslash)
$commandLineRoot = Join-Path $sdkRoot 'cmdline-tools'
$installRoot = Join-Path $commandLineRoot 'latest'
if (Test-Path -LiteralPath $installRoot) {
  throw "Android command-line tools already exist at $installRoot; refusing to overwrite them."
}

$downloadUrl = 'https://dl.google.com/android/repository/commandlinetools-win-15859902_latest.zip'
$expectedSha256 = '90ae805d20434428bffcb699c290860f19bb5f66a67e6b330067e3de801fb04a'
$tempParent = [System.IO.Path]::GetTempPath()
$tempRoot = Join-Path $tempParent ('android-commandline-tools-' + [guid]::NewGuid().ToString('N'))
$resolvedTempRoot = [System.IO.Path]::GetFullPath($tempRoot)
$resolvedTempParent = [System.IO.Path]::GetFullPath($tempParent)
if (-not $resolvedTempRoot.StartsWith($resolvedTempParent, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw 'Temporary installation path escaped the system temporary directory.'
}

New-Item -ItemType Directory -Path $tempRoot -Force | Out-Null
try {
  $archive = Join-Path $tempRoot 'commandlinetools.zip'
  Invoke-WebRequest -Uri $downloadUrl -OutFile $archive
  $actualSha256 = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($actualSha256 -ne $expectedSha256) {
    throw "Android command-line tools checksum mismatch: $actualSha256"
  }

  $extractRoot = Join-Path $tempRoot 'extract'
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [System.IO.Directory]::CreateDirectory($extractRoot) | Out-Null
  [System.IO.Compression.ZipFile]::ExtractToDirectory($archive, $extractRoot)
  $packageRoot = Join-Path $extractRoot 'cmdline-tools'
  $sdkManager = Join-Path $packageRoot 'bin\sdkmanager.bat'
  if (-not (Test-Path -LiteralPath $sdkManager)) {
    throw 'The verified archive did not contain cmdline-tools\bin\sdkmanager.bat.'
  }

  New-Item -ItemType Directory -Path $commandLineRoot -Force | Out-Null
  New-Item -ItemType Directory -Path $installRoot -Force | Out-Null
  Copy-Item -Path (Join-Path $packageRoot '*') -Destination $installRoot -Recurse -Force

  $installedManager = Join-Path $installRoot 'bin\sdkmanager.bat'
  if (-not (Test-Path -LiteralPath $installedManager)) {
    throw "Command-line tools installation did not produce $installedManager."
  }
  Write-Host "Installed Android SDK Command-line Tools to $installRoot"
} finally {
  if (Test-Path -LiteralPath $tempRoot) {
    Remove-Item -LiteralPath $tempRoot -Recurse -Force
  }
}
