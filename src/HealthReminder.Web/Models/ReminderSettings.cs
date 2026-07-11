using System;

namespace HealthReminder.Web.Models
{
    public class ReminderSettings
    {
        // Hydration Reminder Settings
        public bool IsHydrationEnabled { get; set; } = true;
        public int HydrationIntervalMinutes { get; set; } = 45; // Steps of 5, 5 to 120
        public int GlassesPerReminder { get; set; } = 1;
        public int DailyTargetGlasses { get; set; } = 8;
        public string HydrationTune { get; set; } = "zen-chime";

        // Standing Up & Resting Reminder Settings
        public bool IsStandingEnabled { get; set; } = true;
        public int StandingIntervalMinutes { get; set; } = 45; // Steps of 5, 5 to 120
        public string StandingTune { get; set; } = "gentle-harp";

        // Eye Strain Rest Reminder (Optional Section in Rest App)
        public bool EnableEyeStrainReminder { get; set; } = false;
        public int EyeStrainIntervalMinutes { get; set; } = 20; // Steps of 5, 5 to 120
        public string EyeStrainTune { get; set; } = "marimba-drop";

        // Audio Settings
        public int VolumePercent { get; set; } = 80;
        public bool SoundEnabled { get; set; } = true;
        public bool DesktopNotificationsEnabled { get; set; } = true;
    }

    public class AvailableTune
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
    }
}
