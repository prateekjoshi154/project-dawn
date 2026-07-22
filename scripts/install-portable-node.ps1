$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$version = (Get-Content -LiteralPath (Join-Path $root ".node-version") -Raw).Trim()
$archiveName = "node-v$version-win-x64.zip"
$baseUrl = "https://nodejs.org/dist/v$version"
$toolsDir = Join-Path $root ".tools"
$installDir = Join-Path $toolsDir "node-v$version-win-x64"
$nodeExe = Join-Path $installDir "node.exe"
$downloadDir = Join-Path $root "work\node-portable\$version"
$archivePath = Join-Path $downloadDir $archiveName
$checksumsPath = Join-Path $downloadDir "SHASUMS256.txt"

if (Test-Path -LiteralPath $nodeExe) {
    $installedVersion = (& $nodeExe --version).Trim()
    if ($installedVersion -eq "v$version") {
        Write-Host "Node.js $version is already installed for Project Dawn." -ForegroundColor Green
        exit 0
    }
}

New-Item -ItemType Directory -Force -Path $toolsDir, $downloadDir | Out-Null

Write-Host "Downloading official Node.js $version portable runtime..."
Invoke-WebRequest -Uri "$baseUrl/$archiveName" -OutFile $archivePath
Invoke-WebRequest -Uri "$baseUrl/SHASUMS256.txt" -OutFile $checksumsPath

$checksumLine = Get-Content -LiteralPath $checksumsPath |
    Where-Object { $_ -match "\s+$([regex]::Escape($archiveName))$" } |
    Select-Object -First 1

if (-not $checksumLine) {
    throw "Official checksum for $archiveName was not found."
}

$expectedHash = ($checksumLine -split "\s+")[0].ToLowerInvariant()
$actualHash = (Get-FileHash -LiteralPath $archivePath -Algorithm SHA256).Hash.ToLowerInvariant()

if ($actualHash -ne $expectedHash) {
    throw "Node.js archive checksum verification failed."
}

Write-Host "Checksum verified. Extracting runtime..."
Expand-Archive -LiteralPath $archivePath -DestinationPath $toolsDir -Force

$installedVersion = (& $nodeExe --version).Trim()
if ($installedVersion -ne "v$version") {
    throw "Portable Node.js installation verification failed."
}

Write-Host "Node.js $version installed for Project Dawn without administrator access." -ForegroundColor Green
Write-Host "Use '.\dawn.cmd npm run dev' to start the project."
