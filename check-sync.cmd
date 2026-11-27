@echo off
node "%~dp0site\sync-check.mjs" --report "%TEMP%\temple-sync.txt"
if exist "%TEMP%\temple-sync.txt" start notepad "%TEMP%\temple-sync.txt"
