@echo off
cd /d "%~dp0website"
node server.mjs --open
if errorlevel 1 pause
