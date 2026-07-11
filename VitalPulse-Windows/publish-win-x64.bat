@echo off
setlocal
cd /d "%~dp0"
echo Publishing VitalPulse as a self-contained Windows EXE...
dotnet publish VitalPulse.Windows.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o publish\win-x64
if errorlevel 1 (
  echo.
  echo Publish failed. Install the .NET 8 SDK from https://dotnet.microsoft.com/download/dotnet/8.0
  pause
  exit /b 1
)
echo.
echo Done: %CD%\publish\win-x64\VitalPulse.exe
pause
