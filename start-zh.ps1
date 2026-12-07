# 启动 Antigravity 并自动注入中文界面
[CmdletBinding()]
param()

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

$Port = 9222
. (Join-Path $PSScriptRoot 'common.ps1')

Write-Host ""
Write-Host "  Antigravity 中文版启动器" -ForegroundColor Cyan
Write-Host "  ------------------------------------------------------------" -ForegroundColor DarkGray

$exe = Get-AntigravityPath -AllowDialog
if (-not $exe) {
    Write-Host "  没有找到 Antigravity。" -ForegroundColor Red
    Write-Host "  请确认已安装，或手动把 Antigravity.exe 的完整路径写进同目录的 antigravity-path.txt" -ForegroundColor DarkGray
    exit 1
}
Write-Host "  程序位置: $exe" -ForegroundColor DarkGray

$running = Get-Process Antigravity -ErrorAction SilentlyContinue
if ($running) {
    Write-Host "  Antigravity 正在运行，请先把它关掉再运行本脚本。" -ForegroundColor Yellow
    Write-Host "  （托盘图标右键 → 退出，或点窗口右上角 ×）" -ForegroundColor DarkGray
    exit 2
}

# 清掉会干扰 Electron 启动的环境变量
foreach ($v in 'ELECTRON_RUN_AS_NODE', 'ELECTRON_NO_ATTACH_CONSOLE') {
    if (Test-Path "Env:$v") { Remove-Item "Env:$v" -ErrorAction SilentlyContinue }
}

Write-Host "  正在启动..." -ForegroundColor DarkGray
Start-Process -FilePath $exe -ArgumentList "--remote-debugging-port=$Port" -WorkingDirectory (Split-Path $exe) | Out-Null

$ready = $false
for ($i = 1; $i -le 40; $i++) {
    Start-Sleep -Milliseconds 800
    try {
        $null = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/json/version" -TimeoutSec 2
        $ready = $true
        Write-Host "  界面已就绪（等了 $([math]::Round($i*0.8,1)) 秒）" -ForegroundColor DarkGray
        break
    } catch { }
}
if (-not $ready) {
    Write-Host "  等待超时。窗口如果已经出现，可以手动运行 inject.ps1。" -ForegroundColor Yellow
    exit 3
}

Start-Sleep -Seconds 2
$inject = Join-Path $PSScriptRoot 'inject.ps1'
& powershell -NoProfile -ExecutionPolicy Bypass -File $inject -Port $Port
$code = $LASTEXITCODE

Write-Host "  ------------------------------------------------------------" -ForegroundColor DarkGray
if ($code -eq 0) {
    Write-Host "  完成 ✅ 界面已汉化" -ForegroundColor Green
    Write-Host "  提示：调试端口 $Port 会一直开着（仅本机可连），关掉应用即结束。" -ForegroundColor DarkGray
} else {
    Write-Host "  注入没成功（代码 $code），但应用本身是正常打开的。" -ForegroundColor Yellow
}
Write-Host ""
