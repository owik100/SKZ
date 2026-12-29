@echo off
chcp 65001 >nul
title SKZ Archiwum
cd /d "%~dp0"
node scripts\serve.mjs --open
if errorlevel 1 pause
