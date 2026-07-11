using System.IO;
using System.Text.Json;
using VitalPulse.Windows.Models;

namespace VitalPulse.Windows.Services;
public sealed class SettingsService
{
    private readonly string _path = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "VitalPulse", "settings.json");
    private readonly JsonSerializerOptions _options = new() { WriteIndented = true };
    public ReminderSettings Load()
    {
        try { return File.Exists(_path) ? JsonSerializer.Deserialize<ReminderSettings>(File.ReadAllText(_path), _options) ?? new() : new(); }
        catch { return new(); }
    }
    public void Save(ReminderSettings settings)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(_path)!);
        File.WriteAllText(_path, JsonSerializer.Serialize(settings, _options));
    }
}
