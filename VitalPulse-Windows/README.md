# VitalPulse for Windows

A native Windows desktop/tray edition of VitalPulse built with C# and WPF on .NET 8.

## What it does

- Runs continuously in the Windows notification area (system tray).
- Closing or minimizing the window hides it; reminders keep running. Double-click the tray icon to reopen it.
- Right-click the tray icon to open the app, log a glass, or **Exit**.
- Optional **Start with Windows** setting (current-user startup; no administrator rights needed).
- Hydration: 5–120 minute Apple-Watch-style dial, glasses per reminder, daily goal, and daily tracking.
- Standing/rest: independent 5–120 minute dial.
- Eye strain is off and collapsed by default. Off = one combined standing/eye reminder with the standing tune. On = independent interval and tune.
- Six built-in synthesized tunes, individual tune assignment, sound previews, and volume control.
- Desktop popup plus tray balloon notifications, with Done/Log and 5-minute Snooze actions.
- Settings are saved to `%APPDATA%\VitalPulse\settings.json`.

## Make the `.exe` (recommended)

Requirements: Windows 10 or 11, and the [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0).

1. Copy this `VitalPulse-Windows` folder to a Windows PC.
2. Double-click `publish-win-x64.bat`.
3. Find the standalone executable at:
   `publish\win-x64\VitalPulse.exe`
4. You can move the published folder anywhere and create a shortcut to the EXE.

The publish command makes a self-contained x64 build, so the destination PC does not need .NET installed. It is a normal local desktop executable and does not require administrator privileges.

## Run from source

```powershell
dotnet run --project VitalPulse.Windows.csproj
```

## Visual Studio

Open `VitalPulse.Windows.csproj` in Visual Studio 2022 with the **.NET desktop development** workload, then press F5. To publish, right-click the project → Publish → Folder → Self-contained → win-x64 → Produce single file.

## Windows warning on first launch

A personally built, unsigned EXE can trigger Microsoft Defender SmartScreen because it has no commercial code-signing reputation. If you built this source yourself, choose **More info → Run anyway**. For distribution to other people, sign the executable with a trusted code-signing certificate.
