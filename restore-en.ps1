# 以原版方式启动 Antigravity（不注入中文）
[CmdletBinding()]
param()

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

function Find-Antigravity {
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
    $cands = @(
        (Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'),
        (Join-Path $env:LOCALAPPDATA 'Programs\Antigravity\Antigravity.exe'),
        (Join-Path $env:LOCALAPPDATA 'Antigravity\Antigravity.exe'),
        (Join-Path $env:ProgramFiles 'Antigravity\Antigravity.exe'),
        (Join-Path ${env:ProgramFiles(x86)} 'Antigravity\Antigravity.exe')
    )
    foreach ($c in $cands) { if ($c -and (Test-Path $c)) { return $c } }
    try {
        $sh = New-Object -ComObject WScript.Shell
        foreach ($d in @((Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'),
                         (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs'))) {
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
Write-Host "  以原版方式启动 Antigravity（无调试端口、不注入中文）" -ForegroundColor Cyan
Write-Host "  ------------------------------------------------------------" -ForegroundColor DarkGray

$exe = Find-Antigravity
if (-not $exe) {
    Write-Host "  没有找到 Antigravity 安装位置。" -ForegroundColor Red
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
