@echo off
node "%~dp0site\sync-check.mjs" --report "%TEMP%	emple-sync.txt"
if exist "%TEMP%	emple-sync.txt" start notepad "%TEMP%	emple-sync.txt"
