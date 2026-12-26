@echo off
cd /d "%~dp0"
set "PORT=8004"
echo NexusAI 5.2 - Open http://127.0.0.1:8004 in Chrome.
python server.py
pause
