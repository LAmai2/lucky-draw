@echo off
title Lucky draw preview
cd /d "%~dp0"
set "RUN="
py -3 --version >nul 2>&1 && set "RUN=py -3"
if not defined RUN python --version >nul 2>&1 && set "RUN=python"
if not defined RUN goto nopython
echo Lucky draw is at http://localhost:8000
echo Keep this window open. Close it to stop.
start "" http://localhost:8000
%RUN% -m http.server 8000 --bind 127.0.0.1
pause
exit /b
:nopython
echo Python was not found on this computer.
echo Take a screenshot of this window and send it to Claude.
pause
