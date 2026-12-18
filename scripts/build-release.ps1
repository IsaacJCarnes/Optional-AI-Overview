# Packages the extension into releases\vX.Y.Z.zip, ready to upload to the
# Firefox Add-on Developer Hub. The version comes from manifest.json.
# Run it with build-release.bat (double-click), or from PowerShell.

$ErrorActionPreference = 'Stop'
# This script lives in scripts\. The extension itself is in src\, and the
# zip goes into releases\ at the top of the repo.
$root = Split-Path -Parent $PSScriptRoot
$src  = Join-Path $root 'src'
Set-Location $src

# Files and folders (inside src\) that go into the extension.
$files   = @('manifest.json', 'background.js', 'content.js', 'content.css', 'popup.html', 'popup.js')
$folders = @('icons')

foreach ($p in $files + $folders) {
  if (-not (Test-Path $p)) { throw "Missing src\$p - nothing was zipped." }
}

$version = (Get-Content -Raw 'manifest.json' | ConvertFrom-Json).version
if (-not $version) { throw 'Could not read "version" from src\manifest.json.' }

$outDir = Join-Path $root 'releases'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$out = Join-Path $outDir "v$version.zip"
$tmp = "$out.tmp"

if (Test-Path $out) {
  $answer = Read-Host "releases\v$version.zip already exists. Overwrite it? (y/n)"
  if ($answer -notmatch '^[yY]') { Write-Host 'Cancelled. Nothing was changed.'; return }
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

# Collect every file with its path inside the zip. Zip paths must use
# forward slashes or Mozilla's validator rejects the upload.
$entries = @()
foreach ($f in $files) {
  $entries += [pscustomobject]@{ Path = (Join-Path $src $f); Name = $f }
}
foreach ($d in $folders) {
  Get-ChildItem -Path (Join-Path $src $d) -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($src.Length).TrimStart('\', '/').Replace('\', '/')
    $entries += [pscustomobject]@{ Path = $_.FullName; Name = $rel }
  }
}

if (Test-Path $tmp) { Remove-Item $tmp -Force }
$zip = [System.IO.Compression.ZipFile]::Open($tmp, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($e in $entries) {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip, $e.Path, $e.Name, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
}
finally {
  $zip.Dispose()
}

# Re-open the zip to make sure it is readable before keeping it.
$check = [System.IO.Compression.ZipFile]::OpenRead($tmp)
try {
  $names = $check.Entries | ForEach-Object { $_.FullName }
  if ($names -notcontains 'manifest.json') { throw 'manifest.json is not at the top of the zip.' }
}
finally {
  $check.Dispose()
}

Move-Item -Force $tmp $out

Write-Host ''
Write-Host "Created releases\v$version.zip with:"
$names | ForEach-Object { Write-Host "  $_" }
Write-Host ''
Write-Host 'Upload it at https://addons.mozilla.org/developers/ to get it signed.'
