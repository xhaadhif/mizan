$ErrorActionPreference = "Stop"

$PcDir = $PSScriptRoot
$RootDir = Split-Path -Parent $PcDir
$RuntimeDir = Join-Path $PcDir "runtime"
$PkgDir = Join-Path $PcDir "webview2_pkg\extracted"
$OutExe = Join-Path $RootDir "Mizan.exe"
$IconPath = Join-Path $PcDir "mizan.ico"

New-Item -ItemType Directory -Force -Path $RuntimeDir | Out-Null

# 1. Stage the 3 official WebView2 WinForms runtime DLLs cleanly in pc/runtime/
if (Test-Path "$PkgDir\lib\net462\Microsoft.Web.WebView2.Core.dll") {
    Copy-Item -Force "$PkgDir\lib\net462\Microsoft.Web.WebView2.Core.dll" $RuntimeDir
    Copy-Item -Force "$PkgDir\lib\net462\Microsoft.Web.WebView2.WinForms.dll" $RuntimeDir
    Copy-Item -Force "$PkgDir\runtimes\win-x64\native\WebView2Loader.dll" $RuntimeDir
}

$CoreDll = Join-Path $RuntimeDir "Microsoft.Web.WebView2.Core.dll"
$WinFormsDll = Join-Path $RuntimeDir "Microsoft.Web.WebView2.WinForms.dll"
if (!(Test-Path $CoreDll) -or !(Test-Path $WinFormsDll)) {
    throw "Missing WebView2 DLLs in $RuntimeDir"
}

# 2. Generate crisp multi-resolution Mizan.ico (Ruby-Garnet Squircle + Mizan Scale Crest)
Write-Host "[1/2] Generating custom Mizan.ico..."
Add-Type -AssemblyName System.Drawing

function New-MizanBitmap([int]$sz) {
    $bmp = New-Object System.Drawing.Bitmap($sz, $sz, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    $pad = $sz * 0.06
    $w = $sz - 2 * $pad
    $r = $sz * 0.24
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc($pad, $pad, $r * 2, $r * 2, 180, 90)
    $path.AddArc($pad + $w - $r * 2, $pad, $r * 2, $r * 2, 270, 90)
    $path.AddArc($pad + $w - $r * 2, $pad + $w - $r * 2, $r * 2, $r * 2, 0, 90)
    $path.AddArc($pad, $pad + $w - $r * 2, $r * 2, $r * 2, 90, 90)
    $path.CloseFigure()

    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF(0, 0)),
        (New-Object System.Drawing.PointF($sz, $sz)),
        [System.Drawing.Color]::FromArgb(255, 198, 38, 72),
        [System.Drawing.Color]::FromArgb(255, 88, 12, 31)
    )
    $g.FillPath($bgBrush, $path)

    $borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(140, 255, 224, 232), [Math]::Max(1, $sz * 0.025))
    $g.DrawPath($borderPen, $path)

    # Draw subtle Rub' al-Hizb diamond frame
    $cx = $sz / 2.0
    $cy = $sz / 2.0
    $box = $sz * 0.46
    $octPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(135, 255, 240, 228), [Math]::Max(1, $sz * 0.026))
    $g.TranslateTransform($cx, $cy)
    $g.DrawRectangle($octPen, -$box/2, -$box/2, $box, $box)
    $g.RotateTransform(45)
    $g.DrawRectangle($octPen, -$box/2, -$box/2, $box, $box)
    $g.ResetTransform()

    # Draw crisp Mizan Balance Scale
    $scalePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 255, 248, 240), [Math]::Max(1.4, $sz * 0.048))
    $scalePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $scalePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $scalePen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

    $g.DrawLine($scalePen, $cx, $sz * 0.27, $cx, $sz * 0.72)
    $g.DrawLine($scalePen, $sz * 0.36, $sz * 0.72, $sz * 0.64, $sz * 0.72)
    $g.DrawLine($scalePen, $sz * 0.27, $sz * 0.38, $sz * 0.73, $sz * 0.38)

    $panPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 255, 242, 224), [Math]::Max(1.2, $sz * 0.036))
    $panPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $panPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    # Left pan
    $g.DrawLine($panPen, $sz * 0.28, $sz * 0.38, $sz * 0.21, $sz * 0.56)
    $g.DrawLine($panPen, $sz * 0.28, $sz * 0.38, $sz * 0.35, $sz * 0.56)
    $g.DrawArc($panPen, $sz * 0.20, $sz * 0.50, $sz * 0.16, $sz * 0.11, 0, 180)
    # Right pan
    $g.DrawLine($panPen, $sz * 0.72, $sz * 0.38, $sz * 0.65, $sz * 0.56)
    $g.DrawLine($panPen, $sz * 0.72, $sz * 0.38, $sz * 0.79, $sz * 0.56)
    $g.DrawArc($panPen, $sz * 0.64, $sz * 0.50, $sz * 0.16, $sz * 0.11, 0, 180)

    $g.Dispose()
    return $bmp
}

$sizes = @(16, 32, 48, 256)
$pngDatas = @()
foreach ($s in $sizes) {
    $bmp = New-MizanBitmap $s
    $ms = New-Object System.IO.MemoryStream
    $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $pngDatas += ,($ms.ToArray())
    $ms.Dispose()
    $bmp.Dispose()
}

$fs = [System.IO.File]::Create($IconPath)
$bw = New-Object System.IO.BinaryWriter($fs)
# ICONDIR header
$bw.Write([UInt16]0)
$bw.Write([UInt16]1)
$bw.Write([UInt16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $s = $sizes[$i]
    $b = if ($s -ge 256) { [byte]0 } else { [byte]$s }
    $bw.Write($b)
    $bw.Write($b)
    $bw.Write([byte]0)
    $bw.Write([byte]0)
    $bw.Write([UInt16]1)
    $bw.Write([UInt16]32)
    $bw.Write([UInt32]$pngDatas[$i].Length)
    $bw.Write([UInt32]$offset)
    $offset += $pngDatas[$i].Length
}
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $bw.Write($pngDatas[$i])
}
$bw.Close()
$fs.Close()

# 3. Compile native standalone Mizan.exe using Windows built-in .NET 4.x csc.exe
Write-Host "[2/2] Compiling standalone native Mizan.exe..."
$Csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $Csc `
    /nologo `
    /target:winexe `
    /platform:x64 `
    /optimize+ `
    "/win32icon:$IconPath" `
    "/out:$OutExe" `
    "/reference:System.dll" `
    "/reference:System.Drawing.dll" `
    "/reference:System.Windows.Forms.dll" `
    "/reference:$CoreDll" `
    "/reference:$WinFormsDll" `
    "$PcDir\MizanDesktop.cs"
if ($LASTEXITCODE -ne 0) { throw "csc compilation failed" }

# Clean up temporary NuGet extraction folder
if (Test-Path "$PcDir\webview2_pkg") {
    Remove-Item -Recurse -Force "$PcDir\webview2_pkg"
}

$kb = [Math]::Round((Get-Item $OutExe).Length / 1KB, 1)
Write-Host "SUCCESS! Built standalone Windows app: $OutExe ($kb KB)"
