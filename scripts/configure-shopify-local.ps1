[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet(
        "NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN",
        "NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN",
        "SHOPIFY_STOREFRONT_PRIVATE_TOKEN"
    )]
    [string] $Variable,

    [string] $Value
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$projectRoot = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $projectRoot ".env.local"

if ([string]::IsNullOrWhiteSpace($Value)) {
    $Value = Get-Clipboard -Raw
}

$Value = $Value.Trim()

if ([string]::IsNullOrWhiteSpace($Value) -or $Value.Contains("`r") -or $Value.Contains("`n")) {
    throw "The copied value is empty or contains unexpected line breaks."
}

if ($Variable -eq "NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN") {
    $Value = $Value -replace "^https?://", ""
    $Value = $Value.TrimEnd("/")

    if ($Value -notmatch "^[a-z0-9][a-z0-9-]*\.myshopify\.com$") {
        throw "The value is not a valid myshopify.com store domain."
    }
}
elseif ($Value.Length -lt 20 -or $Value -match "\s") {
    throw "The copied token does not have the expected shape."
}

$lines = [System.Collections.Generic.List[string]]::new()

if (Test-Path -LiteralPath $envPath) {
    foreach ($line in @(Get-Content -LiteralPath $envPath)) {
        $lines.Add([string] $line)
    }
}

$replacement = "$Variable=$Value"
$replaced = $false

for ($index = 0; $index -lt $lines.Count; $index++) {
    if ($lines[$index] -match "^\s*$([regex]::Escape($Variable))\s*=") {
        $lines[$index] = $replacement
        $replaced = $true
        break
    }
}

if (-not $replaced) {
    $lines.Add($replacement)
}

$content = ($lines -join [Environment]::NewLine) + [Environment]::NewLine
$utf8WithoutBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($envPath, $content, $utf8WithoutBom)

if ($Variable -ne "NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN") {
    Set-Clipboard -Value " "
}

Write-Host "$Variable is configured in ignored .env.local; its value was not displayed."
