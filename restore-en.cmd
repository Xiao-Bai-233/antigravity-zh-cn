@echo off
chcp 65001 >nul 2>&1
title Antigravity EN
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0restore-en.ps1"
timeout /t 2 >nul
