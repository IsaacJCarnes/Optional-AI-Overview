@echo off
rem Double-click to package the extension into releases\vX.Y.Z.zip.
rem The work is done by build-release.ps1 in this folder.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0build-release.ps1"
if errorlevel 1 echo. & echo Packaging failed - see the message above.
echo.
pause
