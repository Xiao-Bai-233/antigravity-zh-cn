# 公共函数：定位 Antigravity 安装路径
# 被 start-zh.ps1 / restore-en.ps1 引用（dot-source）

function Get-SavedAntigravityPath {
    $f = Join-Path $PSScriptRoot 'antigravity-path.txt'
    if (Test-Path $f) {
        $v = Get-Content $f -Raw -ErrorAction SilentlyContinue
        if ($v) {
            $v = $v.Trim().Trim('"')
            if ($v -and (Test-Path $v)) { return $v }
        }
    }
    return $null
}

function Save-AntigravityPath {
    param([string]$Path)
    if (-not $Path) { return }
    $f = Join-Path $PSScriptRoot 'antigravity-path.txt'
    try {
        [System.IO.File]::WriteAllText($f, $Path, (New-Object System.Text.UTF8Encoding($false)))
    } catch { }
}

function Get-AntigravityPath {
    param([switch]$AllowDialog)

    # ① 用户上次手动指定的路径
    $saved = Get-SavedAntigravityPath
    if ($saved) { return $saved }

    # ② 应用正在运行 → 直接读进程路径
    try {
        $proc = Get-Process Antigravity -ErrorAction SilentlyContinue |
                Where-Object { $_.Path -and (Test-Path $_.Path) } |
                Select-Object -First 1
        if ($proc) { return $proc.Path }
    } catch { }

    # ③ 注册表卸载项（InstallLocation / DisplayIcon）
    $keys = @(
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*'
    )
    $entry = Get-ItemProperty $keys -ErrorAction SilentlyContinue |
             Where-Object { $_.DisplayName -match 'Antigravity' } |
             Select-Object -First 1
    if ($entry) {
        if ($entry.InstallLocation) {
            $p = Join-Path ($entry.InstallLocation.Trim('"')) 'Antigravity.exe'
            if (Test-Path $p) { return $p }
        }
        if ($entry.DisplayIcon) {
            # 形如 "C:\...\Antigravity.exe",0
            $p = ($entry.DisplayIcon -split ',')[0].Trim().Trim('"')
            $p = [Environment]::ExpandEnvironmentVariables($p)
            if (Test-Path $p) { return $p }
        }
    }

    # ④ 常见安装位置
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

    # ⑤ 开始菜单 / 桌面快捷方式
    $dirs = @(
        (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'),
        (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs'),
        ([Environment]::GetFolderPath('Desktop')),
        ([Environment]::GetFolderPath('CommonDesktopDirectory'))
    )
    try {
        $sh = New-Object -ComObject WScript.Shell
        foreach ($d in $dirs) {
            if (-not $d -or -not (Test-Path $d)) { continue }
            $lnk = Get-ChildItem $d -Recurse -Filter '*ntigravity*.lnk' -ErrorAction SilentlyContinue |
                   Select-Object -First 1
            if ($lnk) {
                $t = $sh.CreateShortcut($lnk.FullName).TargetPath
                $t = [Environment]::ExpandEnvironmentVariables($t)
                if ($t -and (Test-Path $t)) { return $t }
            }
        }
    } catch { }

    # ⑥ 全盘浅层搜索（最后手段，限几个常见盘）
    foreach ($root in @($env:LOCALAPPDATA, $env:ProgramFiles, "${env:ProgramFiles(x86)}")) {
        if (-not $root -or -not (Test-Path $root)) { continue }
        $hit = Get-ChildItem $root -Recurse -Depth 3 -Filter 'Antigravity.exe' -ErrorAction SilentlyContinue |
               Select-Object -First 1
        if ($hit) { return $hit.FullName }
    }

    # ⑦ 让用户自己选一次，然后记住
    if ($AllowDialog) {
        try {
            Add-Type -AssemblyName System.Windows.Forms -ErrorAction Stop
            $dlg = New-Object System.Windows.Forms.OpenFileDialog
            $dlg.Title = '请选择 Antigravity.exe'
            $dlg.Filter = 'Antigravity.exe|Antigravity.exe|可执行文件 (*.exe)|*.exe'
            $dlg.CheckFileExists = $true
            if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
                Save-AntigravityPath $dlg.FileName
                return $dlg.FileName
            }
        } catch { }
    }

    return $null
}
