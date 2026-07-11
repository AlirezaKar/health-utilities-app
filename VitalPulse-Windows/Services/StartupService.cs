using Microsoft.Win32;
namespace VitalPulse.Windows.Services;
public static class StartupService
{
    private const string Name="VitalPulse";
    public static void SetEnabled(bool enabled)
    {
        using var key=Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", true);
        if(enabled) key?.SetValue(Name, $"\"{Environment.ProcessPath}\" --background"); else key?.DeleteValue(Name, false);
    }
}
