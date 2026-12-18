@echo off
setlocal

rem Packages the extension into releases\vX.Y.Z.zip, ready to upload to
rem the Firefox Add-on Developer Hub. The version comes from manifest.json.

cd /d "%~dp0"

for /f "usebackq delims=" %%v in (`powershell -NoProfile -Command "(Get-Content -Raw 'manifest.json' | ConvertFrom-Json).version"`) do set "VERSION=%%v"
if not defined VERSION (
  echo Could not read "version" from manifest.json.
  goto :fail
)

set "OUT=releases\v%VERSION%.zip"

rem Files that go into the extension. README, LICENSE, updates.json and
rem this script are left out on purpose.
set "FILES=manifest.json background.js content.js content.css popup.html popup.js icons"

for %%f in (%FILES%) do (
  if not exist "%%f" (
    echo Missing %%f - nothing was zipped.
    goto :fail
  )
)

if not exist releases mkdir releases

if exist "%OUT%" (
  choice /m "%OUT% already exists. Overwrite it"
  if errorlevel 2 goto :cancelled
  del "%OUT%"
)

rem tar.exe ships with Windows 10 and 11. Unlike Compress-Archive, it writes
rem zip paths with forward slashes, which Mozilla's validator expects.
tar -a -c -f "%OUT%" %FILES%
if errorlevel 1 (
  echo Zipping failed.
  goto :fail
)

echo.
echo Created %OUT%
echo Upload it at https://addons.mozilla.org/developers/ to get it signed.
goto :end

:cancelled
echo Cancelled. Nothing was changed.
goto :end

:fail
echo.
pause
exit /b 1

:end
echo.
pause
