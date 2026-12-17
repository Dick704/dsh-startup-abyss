@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "status=1"
set "action="
set "interpreter="
set "selector="
set "ERRORLEVEL="
if /i "%~nx0"=="Install.cmd" set "action=install"
if /i "%~nx0"=="Uninstall.cmd" set "action=uninstall"
if not defined action (
    echo Keep the original name Install.cmd or Uninstall.cmd. 1>&2
    goto :finish
)
pushd "%~dp0" || goto :finish
if not exist "tools\install.py" (
    echo Extract the complete ZIP before running this installer. 1>&2
    goto :leave
)

rem Prefer Python supplied with a standard installation of DeepSeek Harness.
set "runtime=resources\runtime\primary-runtime\dependencies\python\python.exe"
if defined LocalAppData (
    set "candidate=%LocalAppData%\Programs\DeepSeek Harness\%runtime%"
    call :probe
    set "candidate=%LocalAppData%\Programs\deepseek-harness\%runtime%"
    call :probe
)
if defined ProgramFiles (
    set "candidate=%ProgramFiles%\DeepSeek Harness\%runtime%"
    call :probe
)
rem Search PATH only. Never execute a Store alias or a Python from this ZIP.
for %%P in (python.exe python3.exe py.exe) do (
    set "candidate=%%~$PATH:P"
    call :probe
)
if defined LocalAppData (
    set "candidate=%LocalAppData%\Programs\Python\Launcher\py.exe"
    call :probe
)
set "candidate=%SystemRoot%\py.exe"
call :probe
if not defined interpreter (
    echo Python 3.9+ is required. See INSTALL.md and try again. 1>&2
    goto :leave
)
echo Python: "%interpreter%"
"%interpreter%" %selector% -I -B -X utf8 "tools\install.py" "%action%"
set "status=%ERRORLEVEL%"

:leave
popd
:finish
if not "%ABYSS_NO_PAUSE%"=="1" pause
exit /b %status%

:probe
if defined interpreter exit /b 0
if not defined candidate exit /b 0
if not exist "%candidate%" exit /b 0
set "selector="
for %%Q in ("%candidate%") do (
    if /i "%%~dpQ"=="%LocalAppData%\Microsoft\WindowsApps\" exit /b 0
    if /i "%%~dpQ"=="%CD%\" exit /b 0
    if /i "%%~nxQ"=="py.exe" set "selector=-3"
)
"%candidate%" %selector% -I -B -X utf8 -c "import sys, msvcrt, ctypes, ctypes.wintypes, tarfile, hashlib, zlib; sys.exit(sys.version_info < (3, 9))" >nul 2>&1
if "%ERRORLEVEL%"=="0" set "interpreter=%candidate%"
exit /b 0
