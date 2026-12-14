#Requires -Version 5.1
<#
.SYNOPSIS
    Packages a clean, friend-ready downloads/Mizan-Desktop-Windows-Mac-Linux.zip for Windows, macOS, Linux & Android
    and copies Mizan-Android.apk into downloads/.
.DESCRIPTION
    Includes app/, pc/ (excluding __pycache__), desktop launchers for Windows/macOS/Linux,
    Mizan.exe, Mizan-Android.apk, and README.md.
    STRICTLY EXCLUDES personal data/, android/, keystores (*.jks), plan.md, progress.md,
    __pycache__/, *.idsig, and *.zip files.
#>

$ErrorActionPreference = 'Stop'
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DownloadsDir = Join-Path $RootDir 'downloads'
if (-not (Test-Path -LiteralPath $DownloadsDir)) { New-Item -ItemType Directory -Path $DownloadsDir | Out-Null }
$OutZip = Join-Path $DownloadsDir 'Mizan-Desktop-Windows-Mac-Linux.zip'
$Prefix = 'Mizan-v1.5'

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (Test-Path $OutZip) {
    Remove-Item -LiteralPath $OutZip -Force
}

$RootFiles = @(
    'Mizan.exe',
    'Launch-Mizan.bat',
    'Stop-Mizan.bat',
    'Allow-WiFi-Sync.bat',
    'Launch-Mizan.command',
    'Stop-Mizan.command',
    'launch-mizan.sh',
    'stop-mizan.sh',
    'install-linux-desktop.sh',
    'Mizan-Android.apk',
    'README.md'
)

$IncludeDirs = @(
    'app',
    'pc'
)

$ForbiddenPatterns = @(
    '(^|/)data(/|$)',
    '(^|/)android(/|$)',
    '(^|/)__pycache__(/|$)',
    '(^|/)\.git(/|$)',
    '\.jks$',
    '\.keystore$',
    'keystore\.local',
    '\.idsig$',
    '\.pyc$',
    '\.pyo$',
    '\.db(-wal|-shm)?$',
    '\.zip$',
    '(^|/)plan\.md$',
    '(^|/)progress\.md$'
)

function Test-IsForbidden([string]$RelPath) {
    $norm = $RelPath -replace '\\', '/'
    foreach ($pat in $ForbiddenPatterns) {
        if ($norm -imatch $pat) { return $true }
    }
    return $false
}

function Add-ZipFileEntry {
    param(
        [System.IO.Compression.ZipArchive]$Archive,
        [string]$SourcePath,
        [string]$EntryPath
    )
    $normEntry = ($EntryPath -replace '\\', '/').TrimStart('/')
    $entry = $Archive.CreateEntry($normEntry, [System.IO.Compression.CompressionLevel]::Optimal)
    # Mark macOS/Linux shell launchers as POSIX 0755 executable inside the zip!
    if ($normEntry -match '\.(sh|command)$') {
        $entry.ExternalAttributes = 0x81ED0000
    } else {
        $entry.ExternalAttributes = 0x81A40000
    }
    $inStream = [System.IO.File]::OpenRead($SourcePath)
    try {
        $outStream = $entry.Open()
        try {
            $inStream.CopyTo($outStream)
        } finally {
            $outStream.Dispose()
        }
    } finally {
        $inStream.Dispose()
    }
}

$addedCount = 0
$fs = [System.IO.File]::Open($OutZip, [System.IO.FileMode]::Create)
try {
    $archive = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create, $false)
    try {
        # 1. Root release files
        foreach ($fn in $RootFiles) {
            $full = Join-Path $RootDir $fn
            if (Test-Path -LiteralPath $full -PathType Leaf) {
                if (Test-IsForbidden $fn) { continue }
                Add-ZipFileEntry -Archive $archive -SourcePath $full -EntryPath "$Prefix/$fn"
                $addedCount++
            }
        }

        # 2. App & PC directories
        foreach ($dirName in $IncludeDirs) {
            $dirFull = Join-Path $RootDir $dirName
            if (-not (Test-Path -LiteralPath $dirFull -PathType Container)) { continue }
            $files = Get-ChildItem -LiteralPath $dirFull -Recurse -File
            foreach ($f in $files) {
                $rel = $f.FullName.Substring($RootDir.Length).TrimStart('\', '/')
                if (Test-IsForbidden $rel) { continue }
                Add-ZipFileEntry -Archive $archive -SourcePath $f.FullName -EntryPath "$Prefix/$rel"
                $addedCount++
            }
        }
    } finally {
        $archive.Dispose()
    }
} finally {
    $fs.Dispose()
}

# Post-build strict cleanliness audit
$verifyArchive = [System.IO.Compression.ZipFile]::OpenRead($OutZip)
try {
    $violations = @()
    foreach ($e in $verifyArchive.Entries) {
        $sub = $e.FullName -replace "^$Prefix/", ''
        if (Test-IsForbidden $sub) {
            $violations += $e.FullName
        }
    }
    if ($violations.Count -gt 0) {
        Remove-Item -LiteralPath $OutZip -Force
        throw "ABORTED: Forbidden files found in zip: $($violations -join ', ')"
    }
    $totalEntries = $verifyArchive.Entries.Count
} finally {
    $verifyArchive.Dispose()
}

# Also put the Android APK in downloads/ so both downloads live in one place in the repo
$Apk = Join-Path $RootDir 'Mizan-Android.apk'
if (Test-Path -LiteralPath $Apk) { Copy-Item -LiteralPath $Apk -Destination (Join-Path $DownloadsDir 'Mizan-Android.apk') -Force }

$zipMB = [Math]::Round((Get-Item -LiteralPath $OutZip).Length / 1MB, 2)
Write-Host "SUCCESS: Created clean shareable release zip:"
Write-Host "  Path    : $OutZip"
Write-Host "  Files   : $totalEntries"
Write-Host "  Size    : $zipMB MB"
Write-Host "  Verified: ZERO personal data/, android/, keystores, plan.md, progress.md, or __pycache__."
