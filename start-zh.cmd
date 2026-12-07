@echo off
chcp 65001 >nul 2>&1
title Antigravity ZH
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-zh.ps1"
pause
