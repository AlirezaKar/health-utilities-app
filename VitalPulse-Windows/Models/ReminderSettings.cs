using System.ComponentModel;
using System.Runtime.CompilerServices;
using System.Text.Json.Serialization;

namespace VitalPulse.Windows.Models;

public sealed class ReminderSettings : INotifyPropertyChanged
{
    private int _hydrationInterval = 45, _glassesPerReminder = 1, _dailyGoal = 8;
    private int _standingInterval = 45, _eyeInterval = 20, _volume = 80, _glassesToday;
    private bool _eyeEnabled, _soundEnabled = true, _notificationsEnabled = true, _startWithWindows;
    private string _hydrationTune = "zen-chime", _standingTune = "gentle-harp", _eyeTune = "marimba-drop";
    private DateTime _logDate = DateTime.Today;

    public int HydrationInterval { get => _hydrationInterval; set => Set(ref _hydrationInterval, ClampInterval(value)); }
    public int GlassesPerReminder { get => _glassesPerReminder; set => Set(ref _glassesPerReminder, Math.Clamp(value, 1, 8)); }
    public int DailyGoal { get => _dailyGoal; set => Set(ref _dailyGoal, Math.Clamp(value, 1, 30)); }
    public int StandingInterval { get => _standingInterval; set => Set(ref _standingInterval, ClampInterval(value)); }
    public bool EyeEnabled { get => _eyeEnabled; set => Set(ref _eyeEnabled, value); }
    public int EyeInterval { get => _eyeInterval; set => Set(ref _eyeInterval, ClampInterval(value)); }
    public string HydrationTune { get => _hydrationTune; set => Set(ref _hydrationTune, value); }
    public string StandingTune { get => _standingTune; set => Set(ref _standingTune, value); }
    public string EyeTune { get => _eyeTune; set => Set(ref _eyeTune, value); }
    public int Volume { get => _volume; set => Set(ref _volume, Math.Clamp(value, 0, 100)); }
    public bool SoundEnabled { get => _soundEnabled; set => Set(ref _soundEnabled, value); }
    public bool NotificationsEnabled { get => _notificationsEnabled; set => Set(ref _notificationsEnabled, value); }
    public bool StartWithWindows { get => _startWithWindows; set => Set(ref _startWithWindows, value); }
    public int GlassesToday { get { ResetDailyIfNeeded(); return _glassesToday; } set => Set(ref _glassesToday, Math.Max(0, value)); }
    public DateTime LogDate { get => _logDate; set => Set(ref _logDate, value); }
    [JsonIgnore] public double GoalProgress => DailyGoal == 0 ? 0 : Math.Min(1, (double)GlassesToday / DailyGoal);

    public event PropertyChangedEventHandler? PropertyChanged;
    private static int ClampInterval(int v) => Math.Clamp((int)Math.Round(v / 5d) * 5, 5, 120);
    private void Set<T>(ref T field, T value, [CallerMemberName] string? name = null)
    {
        if (EqualityComparer<T>.Default.Equals(field, value)) return;
        field = value; PropertyChanged?.Invoke(this, new(name));
        if (name is nameof(DailyGoal) or nameof(GlassesToday)) PropertyChanged?.Invoke(this, new(nameof(GoalProgress)));
    }
    public void ResetDailyIfNeeded()
    {
        if (_logDate.Date == DateTime.Today) return;
        _logDate = DateTime.Today; _glassesToday = 0;
        PropertyChanged?.Invoke(this, new(nameof(GlassesToday)));
        PropertyChanged?.Invoke(this, new(nameof(GoalProgress)));
    }
}
