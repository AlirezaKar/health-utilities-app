using Microsoft.AspNetCore.Mvc;
using HealthReminder.Web.Models;
using HealthReminder.Web.Services;

namespace HealthReminder.Web.Controllers.Api
{
    [ApiController]
    [Route("api/[controller]")]
    public class RemindersController : ControllerBase
    {
        private readonly IReminderService _reminderService;

        public RemindersController(IReminderService reminderService)
        {
            _reminderService = reminderService;
        }

        [HttpGet("state")]
        public ActionResult<AppDashboardState> GetState()
        {
            return Ok(_reminderService.GetDashboardState());
        }

        [HttpGet("settings")]
        public ActionResult<ReminderSettings> GetSettings()
        {
            return Ok(_reminderService.GetSettings());
        }

        [HttpPost("settings")]
        public ActionResult<ReminderSettings> UpdateSettings([FromBody] ReminderSettings settings)
        {
            var updated = _reminderService.UpdateSettings(settings);
            return Ok(updated);
        }

        [HttpGet("hydration/today")]
        public ActionResult<DailyHydrationSummary> GetTodayHydration()
        {
            return Ok(_reminderService.GetTodayHydration());
        }

        [HttpPost("hydration/log")]
        public ActionResult<HydrationLog> LogHydration([FromQuery] int glasses = 1)
        {
            var log = _reminderService.LogHydration(glasses);
            return Ok(log);
        }

        [HttpPost("hydration/reset")]
        public ActionResult ResetHydration()
        {
            _reminderService.ResetTodayHydration();
            return Ok(new { message = "Today's hydration logs reset." });
        }

        [HttpGet("tunes")]
        public ActionResult<List<AvailableTune>> GetTunes()
        {
            return Ok(_reminderService.GetAvailableTunes());
        }

        [HttpPost("toggle")]
        public ActionResult<object> ToggleRunning([FromQuery] bool? forceState = null)
        {
            var isRunning = _reminderService.ToggleRemindersRunning(forceState);
            return Ok(new { isRunning });
        }
    }
}
