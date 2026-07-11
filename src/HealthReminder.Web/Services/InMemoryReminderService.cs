using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using HealthReminder.Web.Models;

namespace HealthReminder.Web.Services
{
    public class InMemoryReminderService : IReminderService
    {
        private static ReminderSettings _settings = new ReminderSettings
        {
            IsHydrationEnabled = true,
            HydrationIntervalMinutes = 45,
            GlassesPerReminder = 1,
            DailyTargetGlasses = 8,
            HydrationTune = "zen-chime",

            IsStandingEnabled = true,
            StandingIntervalMinutes = 45,
            StandingTune = "gentle-harp",

            EnableEyeStrainReminder = false,
            EyeStrainIntervalMinutes = 20,
            EyeStrainTune = "marimba-drop",

            VolumePercent = 80,
            SoundEnabled = true,
            DesktopNotificationsEnabled = true
        };

        private static readonly List<HydrationLog> _logs = new List<HydrationLog>
        {
            new HydrationLog { Timestamp = DateTime.Now.AddHours(-3), GlassesCount = 1, Notes = "Morning water" },
            new HydrationLog { Timestamp = DateTime.Now.AddHours(-1.5), GlassesCount = 2, Notes = "After coffee" }
        };

        private static bool _areRemindersRunning = false;
        private static readonly object _lock = new object();

        private static readonly List<AvailableTune> _tunes = new List<AvailableTune>
        {
            new AvailableTune { Id = "zen-chime", Name = "Zen Chime", Description = "A peaceful harmonic bell acoustic frequency", Category = "Calm" },
            new AvailableTune { Id = "gentle-harp", Name = "Gentle Harp", Description = "Soothing harp arpeggio ascending notes", Category = "Melodic" },
            new AvailableTune { Id = "marimba-drop", Name = "Marimba Drop", Description = "Upbeat crisp wooden marimba tone", Category = "Vibrant" },
            new AvailableTune { Id = "digital-beep", Name = "Watch Beep", Description = "Clean classic Apple Watch digital alert", Category = "Modern" },
            new AvailableTune { Id = "cosmic-wave", Name = "Cosmic Wave", Description = "Ambient atmospheric synth sweep", Category = "Ambient" },
            new AvailableTune { Id = "morning-dew", Name = "Morning Dew", Description = "Bright cheerful morning chime", Category = "Energizing" }
        };

        public ReminderSettings GetSettings()
        {
            lock (_lock)
            {
                // Return copy
                return new ReminderSettings
                {
                    IsHydrationEnabled = _settings.IsHydrationEnabled,
                    HydrationIntervalMinutes = _settings.HydrationIntervalMinutes,
                    GlassesPerReminder = _settings.GlassesPerReminder,
                    DailyTargetGlasses = _settings.DailyTargetGlasses,
                    HydrationTune = _settings.HydrationTune,

                    IsStandingEnabled = _settings.IsStandingEnabled,
                    StandingIntervalMinutes = _settings.StandingIntervalMinutes,
                    StandingTune = _settings.StandingTune,

                    EnableEyeStrainReminder = _settings.EnableEyeStrainReminder,
                    EyeStrainIntervalMinutes = _settings.EyeStrainIntervalMinutes,
                    EyeStrainTune = _settings.EyeStrainTune,

                    VolumePercent = _settings.VolumePercent,
                    SoundEnabled = _settings.SoundEnabled,
                    DesktopNotificationsEnabled = _settings.DesktopNotificationsEnabled
                };
            }
        }

        public ReminderSettings UpdateSettings(ReminderSettings settings)
        {
            lock (_lock)
            {
                // Validate steps of 5, between 5 and 120
                settings.HydrationIntervalMinutes = Math.Clamp(Math.Max(5, (settings.HydrationIntervalMinutes + 2) / 5 * 5), 5, 120);
                settings.StandingIntervalMinutes = Math.Clamp(Math.Max(5, (settings.StandingIntervalMinutes + 2) / 5 * 5), 5, 120);
                settings.EyeStrainIntervalMinutes = Math.Clamp(Math.Max(5, (settings.EyeStrainIntervalMinutes + 2) / 5 * 5), 5, 120);

                settings.GlassesPerReminder = Math.Clamp(settings.GlassesPerReminder, 1, 5);
                settings.DailyTargetGlasses = Math.Clamp(settings.DailyTargetGlasses, 1, 30);

                _settings = settings;
                return GetSettings();
            }
        }

        public DailyHydrationSummary GetTodayHydration()
        {
            lock (_lock)
            {
                var todayLogs = _logs.Where(l => l.Timestamp.Date == DateTime.Now.Date).OrderByDescending(l => l.Timestamp).ToList();
                return new DailyHydrationSummary
                {
                    Date = DateTime.Now.Date,
                    TotalGlassesDrank = todayLogs.Sum(l => l.GlassesCount),
                    TargetGlasses = _settings.DailyTargetGlasses,
                    Logs = todayLogs
                };
            }
        }

        public HydrationLog LogHydration(int glasses)
        {
            lock (_lock)
            {
                var log = new HydrationLog
                {
                    Id = Guid.NewGuid(),
                    Timestamp = DateTime.Now,
                    GlassesCount = Math.Clamp(glasses, 1, 5),
                    Notes = $"Logged {glasses} glass(es)"
                };
                _logs.Add(log);
                return log;
            }
        }

        public void ResetTodayHydration()
        {
            lock (_lock)
            {
                _logs.RemoveAll(l => l.Timestamp.Date == DateTime.Now.Date);
            }
        }

        public List<AvailableTune> GetAvailableTunes()
        {
            return _tunes.ToList();
        }

        public AppDashboardState GetDashboardState()
        {
            return new AppDashboardState
            {
                Settings = GetSettings(),
                TodayHydration = GetTodayHydration(),
                AvailableTunes = GetAvailableTunes(),
                AreRemindersRunning = _areRemindersRunning,
                LastUpdated = DateTime.UtcNow
            };
        }

        public bool ToggleRemindersRunning(bool? forceState = null)
        {
            lock (_lock)
            {
                if (forceState.HasValue)
                {
                    _areRemindersRunning = forceState.Value;
                }
                else
                {
                    _areRemindersRunning = !_areRemindersRunning;
                }
                return _areRemindersRunning;
            }
        }
    }
}
