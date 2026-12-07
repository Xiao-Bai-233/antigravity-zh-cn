# 启动 Antigravity 并自动注入中文界面
# 自动定位安装路径，适用于任意机器
[CmdletBinding()]
param()

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

$Port = 9222

function Find-Antigravity {
    # 1) 注册表卸载项
    $keys = @(
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*'
    )
    $entry = Get-ItemProperty $keys -ErrorAction SilentlyContinue |
             Where-Object { $_.DisplayName -match 'Antigravity' } |
             Select-Object -First 1
    if ($entry -and $entry.InstallLocation) {
        $p = Join-Path $entry.InstallLocation 'Antigravity.exe'
        if (Test-Path $p) { return $p }
    }

    # 2) 常见安装路径
    $cands = @(
        (Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'),
        (Join-Path $env:LOCALAPPDATA 'Programs\Antigravity\Antigravity.exe'),
        (Join-Path $env:LOCALAPPDATA 'Antigravity\Antigravity.exe'),
        (Join-Path $env:ProgramFiles 'Antigravity\Antigravity.exe'),
        (Join-Path ${env:ProgramFiles(x86)} 'Antigravity\Antigravity.exe')
    )
    foreach ($c in $cands) {
        if ($c -and (Test-Path $c)) { return $c }
    }

    # 3) 开始菜单快捷方式
    $dirs = @(
        (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'),
        (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs')
    )
    try {
        $sh = New-Object -ComObject WScript.Shell
        foreach ($d in $dirs) {
            $lnk = Get-ChildItem $d -Recurse -Filter '*ntigravity*.lnk' -ErrorAction SilentlyContinue |
                   Select-Object -First 1
            if ($lnk) {
                $t = $sh.CreateShortcut($lnk.FullName).TargetPath
                if ($t -and (Test-Path $t)) { return $t }
            }
        }
    } catch { }

    return $null
}

Write-Host ""
Write-Host "  Antigravity 中文版启动器" -ForegroundColor Cyan
Write-Host "  ------------------------------------------------------------" -ForegroundColor DarkGray

$exe = Find-Antigravity
if (-not $exe) {
    Write-Host "  没有找到 Antigravity 安装位置。" -ForegroundColor Red
    Write-Host "  请先安装 Antigravity 桌面端，或手动编辑 start-zh.ps1 里的路径。" -ForegroundColor DarkGray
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
