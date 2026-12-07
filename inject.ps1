# 连接 Antigravity 的调试端口，把中文注入进界面
# 用法：.\inject.ps1            （默认端口 9222）
#       .\inject.ps1 -Port 9222

[CmdletBinding()]
param(
    [int]$Port = 9222
)

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

$jsFile = Join-Path $PSScriptRoot 'translate.js'
if (-not (Test-Path $jsFile)) { Write-Host "找不到 translate.js" -ForegroundColor Red; exit 1 }
$source = [System.IO.File]::ReadAllText($jsFile, [System.Text.Encoding]::UTF8)

# ---------- 1. 找到主界面页面（界面加载需要时间，最多等 25 秒） ----------
$page = $null
$targets = $null
for ($i = 0; $i -lt 25; $i++) {
    try {
        $targets = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/json/list" -TimeoutSec 3
    } catch {
        Start-Sleep -Milliseconds 800
        continue
    }
    $page = $targets | Where-Object { $_.type -eq 'page' -and $_.url -match '127\.0\.0\.1' } | Select-Object -First 1
    if ($page) { break }
    Start-Sleep -Milliseconds 800
}

if (-not $page) {
    Write-Host "没有找到主界面页面（窗口可能还在加载）" -ForegroundColor Yellow
    exit 3
}

# ---------- 2. 建立 WebSocket ----------
$ws = [System.Net.WebSockets.ClientWebSocket]::new()
$ws.Options.KeepAliveInterval = [TimeSpan]::FromSeconds(20)
$uri = [Uri]$page.webSocketDebuggerUrl
$cts = [System.Threading.CancellationToken]::None
try {
    $ws.ConnectAsync($uri, $cts).Wait(8000) | Out-Null
} catch {
    Write-Host "WebSocket 连接失败：$($_.Exception.Message)" -ForegroundColor Red
    exit 4
}

$script:msgId = 0
$buffer = New-Object byte[] 1048576

function Send-Cdp {
    param([string]$Method, $Params)
    $script:msgId++
    $payload = @{ id = $script:msgId; method = $Method }
    if ($null -ne $Params) { $payload.params = $Params }
    $json = $payload | ConvertTo-Json -Compress -Depth 20
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $seg = [ArraySegment[byte]]::new($bytes)
    $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts).Wait(8000) | Out-Null
    return $script:msgId
}

function Receive-ForId {
    param([int]$Id, [int]$TimeoutMs = 8000)
    $deadline = (Get-Date).AddMilliseconds($TimeoutMs)
    while ((Get-Date) -lt $deadline) {
        $ms = New-Object System.IO.MemoryStream
        do {
            $seg = [ArraySegment[byte]]::new($buffer)
            $task = $ws.ReceiveAsync($seg, $cts)
            if (-not $task.Wait(3000)) { continue }
            $res = $task.Result
            $ms.Write($buffer, 0, $res.Count)
        } while (-not $res.EndOfMessage)

        $text = [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
        $ms.Dispose()
        try { $obj = $text | ConvertFrom-Json } catch { continue }
        if ($obj.id -eq $Id) { return $obj }
    }
    return $null
}

# ---------- 3. 让脚本在每次页面刷新后自动重装 ----------
$id1 = Send-Cdp -Method 'Page.enable'
Receive-ForId -Id $id1 -TimeoutMs 3000 | Out-Null

$id2 = Send-Cdp -Method 'Page.addScriptToEvaluateOnNewDocument' -Params @{ source = $source }
Receive-ForId -Id $id2 -TimeoutMs 3000 | Out-Null

# ---------- 4. 立即对当前页面执行一次 ----------
$id3 = Send-Cdp -Method 'Runtime.evaluate' -Params @{
    expression    = $source
    returnByValue = $true
}
$r = Receive-ForId -Id $id3 -TimeoutMs 8000
$val = $null
if ($r -and $r.result -and $r.result.result) { $val = $r.result.result.value }

try { $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, 'done', $cts).Wait(2000) | Out-Null } catch { }
$ws.Dispose()

if ($null -ne $val) {
    Write-Host "  [OK] 中文已注入（$val）" -ForegroundColor Green
    exit 0
} else {
    Write-Host "  [!!] 注入结果未知，但脚本已挂载" -ForegroundColor Yellow
    exit 0
}
