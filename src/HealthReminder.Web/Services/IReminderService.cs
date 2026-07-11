using System;
using System.Collections.Generic;
using HealthReminder.Web.Models;

namespace HealthReminder.Web.Services
{
    public interface IReminderService
    {
        ReminderSettings GetSettings();
        ReminderSettings UpdateSettings(ReminderSettings settings);
        DailyHydrationSummary GetTodayHydration();
        HydrationLog LogHydration(int glasses);
        void ResetTodayHydration();
        List<AvailableTune> GetAvailableTunes();
        AppDashboardState GetDashboardState();
        bool ToggleRemindersRunning(bool? forceState = null);
    }
}
