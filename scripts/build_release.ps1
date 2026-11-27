<#
.SYNOPSIS
    一键打包纯 Microsoft Edge 扩展发布压缩包（供 GitHub Releases 分发）。
#>
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$ExtDir = Join-Path $Root "edge-extension"
$DistDir = Join-Path $Root "dist"
New-Item -ItemType Directory -Force -Path $DistDir | Out-Null

$Manifest = Get-Content (Join-Path $ExtDir "manifest.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$Ver = $Manifest.version
$OutZip = Join-Path $DistDir "jiqimao-microsoft-rewards-edge-v$Ver.zip"
if (Test-Path $OutZip) { Remove-Item $OutZip -Force }

Compress-Archive -Path (Join-Path $ExtDir "*") -DestinationPath $OutZip -CompressionLevel Optimal
Write-Host "发布包构建完成：$OutZip ($([math]::Round((Get-Item $OutZip).Length / 1KB, 1)) KB)" -ForegroundColor Green
