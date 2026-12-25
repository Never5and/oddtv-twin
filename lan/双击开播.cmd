@echo off
setlocal
pushd "%~dp0" || exit /b 1
where.exe py >nul 2>nul
if not errorlevel 1 (
  py -3 -X utf8 -B start.py
  goto finish
)
where.exe python >nul 2>nul
if not errorlevel 1 (
  python -X utf8 -B start.py
  goto finish
)
echo This optional LAN mode requires Python 3.9 or newer.
echo You can also open game.html for the offline game.
:finish
popd
pause
endlocal
