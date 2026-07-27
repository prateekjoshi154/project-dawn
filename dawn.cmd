@echo off
setlocal
set /p NODE_VERSION=<"%~dp0.node-version"
set "NODE_HOME=%~dp0.tools\node-v%NODE_VERSION%-win-x64"
set "WRANGLER_LOG_PATH=%~dp0.wrangler\wrangler.log"
set "WRANGLER_REGISTRY_PATH=%~dp0.wrangler\registry"

if not exist "%NODE_HOME%\node.exe" (
  echo Project Dawn portable Node.js is not installed.
  echo Run: .\setup-node.cmd
  exit /b 1
)

set "PATH=%NODE_HOME%;%PATH%"

if "%~1"=="" (
  node --version
  npm --version
  exit /b 0
)

call %*
exit /b %ERRORLEVEL%
