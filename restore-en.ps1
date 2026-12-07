# 以原版方式启动 Antigravity（不注入中文）
[CmdletBinding()]
param()

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

. (Join-Path $PSScriptRoot 'common.ps1')

Write-Host ""
Write-Host "  以原版方式启动 Antigravity（无调试端口、不注入中文）" -ForegroundColor Cyan
Write-Host "  ------------------------------------------------------------" -ForegroundColor DarkGray

$exe = Get-AntigravityPath -AllowDialog
if (-not $exe) {
    Write-Host "  没有找到 Antigravity。" -ForegroundColor Red
    exit 1
}

$running = Get-Process Antigravity -ErrorAction SilentlyContinue
if ($running) {
    Write-Host "  Antigravity 正在运行，请先关闭它。" -ForegroundColor Yellow
    exit 2
}

foreach ($v in 'ELECTRON_RUN_AS_NODE', 'ELECTRON_NO_ATTACH_CONSOLE') {
    if (Test-Path "Env:$v") { Remove-Item "Env:$v" -ErrorAction SilentlyContinue }
}

Start-Process -FilePath $exe -WorkingDirectory (Split-Path $exe) | Out-Null
Write-Host "  已启动（原版英文界面）" -ForegroundColor Green
Write-Host ""
