using System;
using System.Collections.Generic;

namespace HealthReminder.Web.Models
{
    public class HydrationLog
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public int GlassesCount { get; set; }
        public string Notes { get; set; } = string.Empty;
    }

    public class DailyHydrationSummary
    {
        public DateTime Date { get; set; } = DateTime.UtcNow.Date;
        public int TotalGlassesDrank { get; set; }
        public int TargetGlasses { get; set; }
        public double ProgressPercentage => TargetGlasses > 0 
            ? Math.Min(100.0, Math.Round((double)TotalGlassesDrank / TargetGlasses * 100, 1)) 
            : 0;
        public List<HydrationLog> Logs { get; set; } = new List<HydrationLog>();
    }

    public class AppDashboardState
    {
        public ReminderSettings Settings { get; set; } = new ReminderSettings();
        public DailyHydrationSummary TodayHydration { get; set; } = new DailyHydrationSummary();
        public List<AvailableTune> AvailableTunes { get; set; } = new List<AvailableTune>();
        public bool AreRemindersRunning { get; set; } = false;
        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    }
}
