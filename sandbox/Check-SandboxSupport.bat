@echo off
setlocal
title Windows Sandbox - Systempruefung

rem Laeuft ohne Adminrechte. Mit Adminrechten (Rechtsklick > Als Administrator
rem ausfuehren) wird zusaetzlich der Feature-Status genau geprueft.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Check-SandboxSupport.ps1"
set "CODE=%errorlevel%"

echo.
pause
exit /b %CODE%
