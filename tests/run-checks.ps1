<#
.SYNOPSIS
  Automated checks for Mizan (Windows PowerShell 5.1+, Python 3, Google Chrome).
    1. Server security tests  (isolated server on port 8796 with a temp data dir)
    2. Storage / sync unit tests (settings split, merge, migration, clock offset)
    3. UI smoke test: every tab at 390px and 1440px - JS errors, horizontal overflow,
       empty gaps in Settings rows
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File tests\run-checks.ps1
#>
param([string]$Chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe')
$ErrorActionPreference = 'Stop'
$tests = $PSScriptRoot
$root = Split-Path $tests
$app = Join-Path $root 'app'
$out = Join-Path $tests 'results.txt'
$profiles = Join-Path $tests '.profiles'
New-Item -ItemType Directory -Force $profiles | Out-Null
$failed = $false

# 1) server security
$tmpData = Join-Path $env:TEMP ("mizan-test-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory $tmpData | Out-Null
$srv = Start-Process python -ArgumentList '-I', (Join-Path $root 'pc\mizan_server.py'), '--port', '8796', '--host', '127.0.0.1', '--data-dir', $tmpData -PassThru -WindowStyle Hidden
Start-Sleep 2
try {
  Write-Host "== Server security tests"
  $res = & python -I (Join-Path $tests 'test_server.py')
  $res | ForEach-Object { Write-Host $_ }
  if ($res -match '^FAIL') { $failed = $true }
} finally {
  Stop-Process -Id $srv.Id -Confirm:$false -ErrorAction SilentlyContinue
  Remove-Item -Recurse -Force $tmpData -ErrorAction SilentlyContinue
}

# test web server for the browser checks
$web = Start-Process python -ArgumentList '-I', (Join-Path $tests 'serve.py'), $app, $tests, $out, '8797' -PassThru -WindowStyle Hidden
Start-Sleep 1

function Invoke-Page([string]$url, [string]$pattern, [int]$winW = 1280, [int]$winH = 900) {
  Remove-Item $out -ErrorAction SilentlyContinue
  $prof = Join-Path $profiles ([guid]::NewGuid().ToString('N').Substring(0, 8))
  $ch = Start-Process $Chrome -ArgumentList '--headless=new', "--user-data-dir=$prof", "--window-size=$winW,$winH", '--remote-debugging-port=0', $url -PassThru
  $i = 0
  while ($i -lt 60) { Start-Sleep 1; $i++; if ((Test-Path $out) -and (Select-String -Path $out -Pattern $pattern -Quiet)) { break } }
  Stop-Process -Id $ch.Id -Confirm:$false -ErrorAction SilentlyContinue
  Start-Sleep 1
  Remove-Item -Recurse -Force $prof -ErrorAction SilentlyContinue
  if (Test-Path $out) { return (Get-Content $out | Where-Object { $_ -match $pattern } | Select-Object -First 1) }
  return $null
}

try {
  Write-Host "== Storage / sync unit tests"
  $r = Invoke-Page 'http://127.0.0.1:8797/__h/st.html' 'storageTests|harnessError'
  if (-not $r) { Write-Host 'FAIL storage tests timed out'; $failed = $true }
  else {
    $j = $r | ConvertFrom-Json
    if ($j.harnessError) { Write-Host "FAIL $($j.harnessError)"; $failed = $true }
    $j.storageTests | ForEach-Object { Write-Host $_; if ($_ -like 'FAIL*') { $failed = $true } }
  }

  foreach ($w in 390, 1440) {
    Write-Host "== UI smoke test @ ${w}px"
    $r = Invoke-Page "http://127.0.0.1:8797/__h/h.html?w=$w&h=844&mode=check" '"tabs"|harnessError' ([Math]::Max(500, $w)) 900
    if (-not $r) { Write-Host 'FAIL smoke test timed out'; $failed = $true; continue }
    $j = $r | ConvertFrom-Json
    foreach ($p in $j.tabs.PSObject.Properties) {
      $t = $p.Value
      $bad = @()
      if ($t.overflow.Count) { $bad += "overflow: $($t.overflow -join ', ')" }
      if ($t.gaps -and $t.gaps.Count) { $bad += "gaps: $($t.gaps -join ', ')" }
      if ($t.tall -and $t.tall.Count) { $bad += "tall inputs: $($t.tall -join ', ')" }
      if ($t.newErrors.Count) { $bad += "errors: $($t.newErrors -join ' | ')" }
      if ($bad.Count) { Write-Host "FAIL $($p.Name): $($bad -join '; ')"; $failed = $true } else { Write-Host "PASS $($p.Name)" }
    }
  }
} finally {
  Stop-Process -Id $web.Id -Confirm:$false -ErrorAction SilentlyContinue
  Remove-Item -Recurse -Force $profiles -ErrorAction SilentlyContinue
}

if ($failed) { Write-Host "`nSOME CHECKS FAILED"; exit 1 } else { Write-Host "`nALL CHECKS PASSED" }
