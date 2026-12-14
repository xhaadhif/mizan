param(
    [string]$SdkRoot = "",
    [string]$JavaHome = ""
)

$ErrorActionPreference = "Stop"

# Resolve the Android SDK: -SdkRoot, then ANDROID_SDK_ROOT / ANDROID_HOME, then android/sdk.local.txt (not shared)
if (-not $SdkRoot) { $SdkRoot = $env:ANDROID_SDK_ROOT }
if (-not $SdkRoot) { $SdkRoot = $env:ANDROID_HOME }
$SdkLocalFile = Join-Path $PSScriptRoot "sdk.local.txt"
if (-not $SdkRoot -and (Test-Path $SdkLocalFile)) { $SdkRoot = (Get-Content $SdkLocalFile -TotalCount 1).Trim() }
if (-not $SdkRoot) { throw "Android SDK not found: pass -SdkRoot, set ANDROID_SDK_ROOT, or put its path in android/sdk.local.txt" }
if (-not $JavaHome) { $JavaHome = $env:JAVA_HOME }
if (-not $JavaHome) { $JavaHome = "C:\Program Files\Java\jdk-21" }

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$AndroidDir = $PSScriptRoot
$AppSrcDir = Join-Path $ProjectRoot "app"
$BuildDir = Join-Path $AndroidDir "build"
$AssetsWwwDir = Join-Path $BuildDir "assets\www"
$OutApk = Join-Path $ProjectRoot "Mizan-Android.apk"

$BuildTools = Join-Path $SdkRoot "build-tools\34.0.0"
$PlatformJar = Join-Path $SdkRoot "platforms\android-34\android.jar"

$Aapt2 = Join-Path $BuildTools "aapt2.exe"
$D8 = Join-Path $BuildTools "d8.bat"
$R8Jar = Join-Path $SdkRoot "r8-8.5.35.jar"
$ZipAlign = Join-Path $BuildTools "zipalign.exe"
$ApkSigner = Join-Path $BuildTools "apksigner.bat"
$Java = Join-Path $JavaHome "bin\java.exe"
$Javac = Join-Path $JavaHome "bin\javac.exe"
$Jar = Join-Path $JavaHome "bin\jar.exe"
$Keytool = Join-Path $JavaHome "bin\keytool.exe"

$env:JAVA_HOME = $JavaHome
$env:PATH = "$JavaHome\bin;$env:PATH"

Write-Host "[1/7] Preparing build workspace & bundling app assets..."
if (Test-Path $BuildDir) { Remove-Item -Recurse -Force $BuildDir }
New-Item -ItemType Directory -Force -Path "$BuildDir\compiled_res", "$BuildDir\gen", "$BuildDir\classes", "$BuildDir\dex", $AssetsWwwDir | Out-Null

# Start from an empty assets/www so files removed from app/ never linger in the APK
Get-ChildItem -Path $AssetsWwwDir -Force -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
# Copy shared web app (including official 13-zone ACJU Sri Lanka data) into assets/www
Copy-Item -Recurse -Force "$AppSrcDir\*" $AssetsWwwDir

Write-Host "[2/7] Compiling Android resources with aapt2..."
& $Aapt2 compile --dir "$AndroidDir\res" -o "$BuildDir\compiled_res\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

Write-Host "[3/7] Linking resources & manifest with aapt2..."
# Note: Do NOT pass -A to aapt2.exe on Windows - Windows aapt2 writes backslash ('\')
# separators into nested asset ZIP entries (e.g. 'assets/www\index.html'), which causes
# Android's POSIX AssetManager.open("www/index.html") to throw FileNotFoundException!
# Instead, we package assets/www/* below with guaranteed POSIX '/' forward slashes.
& $Aapt2 link `
    -I $PlatformJar `
    --manifest "$AndroidDir\AndroidManifest.xml" `
    --java "$BuildDir\gen" `
    -o "$BuildDir\unaligned.apk" `
    "$BuildDir\compiled_res\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

Write-Host "[4/7] Compiling Java sources..."
$JavaFiles = @(Get-ChildItem -Recurse -Filter "*.java" "$AndroidDir\src", "$BuildDir\gen" | ForEach-Object { $_.FullName })
& $Javac -source 8 -target 8 -classpath $PlatformJar -d "$BuildDir\classes" $JavaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "[5/7] Converting bytecode to DEX with D8..."
& $Jar cf "$BuildDir\classes.jar" -C "$BuildDir\classes" .
if ($LASTEXITCODE -ne 0) { throw "jar failed" }

if (Test-Path $R8Jar) {
    & $Java -cp $R8Jar com.android.tools.r8.D8 --release --lib $PlatformJar --min-api 24 --output "$BuildDir\dex" "$BuildDir\classes.jar"
} else {
    & $D8 --release --lib $PlatformJar --min-api 24 --output "$BuildDir\dex" "$BuildDir\classes.jar"
}
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

Write-Host "[6/7] Packaging classes.dex + POSIX-normalized assets/www/* & zipaligning..."
# Add classes.dex and all app/ web assets using .NET ZipFile with strictly POSIX '/' entry names
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$BuildDir\unaligned.apk", [System.IO.Compression.ZipArchiveMode]::Update)
try {
    $entry = $zip.GetEntry("classes.dex")
    if ($entry) { $entry.Delete() }
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$BuildDir\dex\classes.dex", "classes.dex", [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null

    $rootFull = (Get-Item $AssetsWwwDir).FullName.TrimEnd('\', '/')
    $assetFiles = Get-ChildItem -Path $AssetsWwwDir -Recurse -File | Sort-Object FullName
    foreach ($f in $assetFiles) {
        $rel = $f.FullName.Substring($rootFull.Length).TrimStart('\', '/').Replace('\', '/')
        $entryName = "assets/www/$rel"
        $existing = $zip.GetEntry($entryName)
        if ($existing) { $existing.Delete() }
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally {
    $zip.Dispose()
}

& $ZipAlign -f -p 4 "$BuildDir\unaligned.apk" "$BuildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }
& $ZipAlign -c 4 "$BuildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign verification failed" }

Write-Host "[7/7] Signing APK with release keystore (v1 + v2 + v3)..."
$Keystore = Join-Path $AndroidDir "mizan-signing.jks"
# Keystore password: $env:MIZAN_KEYSTORE_PASS, or android/keystore.local.txt (never committed / shared).
# If neither exists, a random password is generated and saved to keystore.local.txt with a new keystore.
$PassFile = Join-Path $AndroidDir "keystore.local.txt"
$KsPass = $env:MIZAN_KEYSTORE_PASS
if (-not $KsPass -and (Test-Path $PassFile)) { $KsPass = (Get-Content $PassFile -TotalCount 1).Trim() }
if (!(Test-Path $Keystore)) {
    if (-not $KsPass) {
        $KsPass = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 24 | ForEach-Object { [char]$_ })
        Set-Content -Path $PassFile -Value $KsPass -Encoding ASCII
        Write-Host "Generated a new signing key. Password saved to android/keystore.local.txt - back it up with mizan-signing.jks."
    }
    & $Keytool -genkeypair -v -keystore $Keystore -storepass $KsPass -keypass $KsPass `
        -alias mizan -keyalg RSA -keysize 2048 -validity 10000 `
        -dname "CN=Mizan, O=Mizan" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}
if (-not $KsPass) { throw "Keystore password not found: set MIZAN_KEYSTORE_PASS or create android/keystore.local.txt" }

& $ApkSigner sign --ks $Keystore --ks-pass "pass:$KsPass" --key-pass "pass:$KsPass" --ks-key-alias mizan --out $OutApk "$BuildDir\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner failed" }

& $ApkSigner verify --verbose $OutApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

# Strict raw binary ZIP Central Directory + Local File Header POSIX-slash verification
$apkBytes = [System.IO.File]::ReadAllBytes($OutApk)
$eocdPos = -1
for ($i = $apkBytes.Length - 22; $i -ge [Math]::Max(0, $apkBytes.Length - 65557); $i--) {
    if ($apkBytes[$i] -eq 0x50 -and $apkBytes[$i+1] -eq 0x4B -and $apkBytes[$i+2] -eq 0x05 -and $apkBytes[$i+3] -eq 0x06) {
        $eocdPos = $i; break
    }
}
if ($eocdPos -lt 0) { throw "APK ZIP EOCD header not found!" }
$cdSize = [BitConverter]::ToUInt32($apkBytes, $eocdPos + 12)
$cdOff  = [BitConverter]::ToUInt32($apkBytes, $eocdPos + 16)
$pos = [int]$cdOff
$foundIndex = $false; $foundCss = $false; $foundMainJs = $false
while ($pos -lt ($cdOff + $cdSize)) {
    $fnLen = [BitConverter]::ToUInt16($apkBytes, $pos + 28)
    $exLen = [BitConverter]::ToUInt16($apkBytes, $pos + 30)
    $cmLen = [BitConverter]::ToUInt16($apkBytes, $pos + 32)
    $lOff  = [BitConverter]::ToUInt32($apkBytes, $pos + 42)
    $cdName = [System.Text.Encoding]::UTF8.GetString($apkBytes, $pos + 46, $fnLen)
    $lFnLen = [BitConverter]::ToUInt16($apkBytes, $lOff + 26)
    $lfhName = [System.Text.Encoding]::UTF8.GetString($apkBytes, $lOff + 30, $lFnLen)
    if ($cdName.Contains('\') -or $lfhName.Contains('\')) {
        throw "FATAL: Backslash found in APK entry! CD='$cdName' LFH='$lfhName'"
    }
    if ($cdName -eq 'assets/www/index.html') { $foundIndex = $true }
    if ($cdName -eq 'assets/www/css/styles.css') { $foundCss = $true }
    if ($cdName -eq 'assets/www/js/main.js') { $foundMainJs = $true }
    $pos += 46 + $fnLen + $exLen + $cmLen
}
if (-not ($foundIndex -and $foundCss -and $foundMainJs)) {
    throw "FATAL: Required assets/www/* entries missing in APK!"
}
Write-Host "Verified raw ZIP headers: 0 backslashes, assets/www/* POSIX-clean!"

$sizeKB = [Math]::Round((Get-Item $OutApk).Length / 1KB, 1)
Write-Host ""
Write-Host "SUCCESS! Built & verified signed APK: $OutApk ($sizeKB KB)"
