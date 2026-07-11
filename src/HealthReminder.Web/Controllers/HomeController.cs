using Microsoft.AspNetCore.Mvc;
using HealthReminder.Web.Models;
using HealthReminder.Web.Services;

namespace HealthReminder.Web.Controllers
{
    public class HomeController : Controller
    {
        private readonly IReminderService _reminderService;

        public HomeController(IReminderService reminderService)
        {
            _reminderService = reminderService;
        }

        public IActionResult Index()
        {
            var state = _reminderService.GetDashboardState();
            return View(state);
        }

        public IActionResult Hydration()
        {
            var state = _reminderService.GetDashboardState();
            ViewData["ActiveTab"] = "hydration";
            return View("Index", state);
        }

        public IActionResult Rest()
        {
            var state = _reminderService.GetDashboardState();
            ViewData["ActiveTab"] = "rest";
            return View("Index", state);
        }

        public IActionResult Settings()
        {
            var state = _reminderService.GetDashboardState();
            ViewData["ActiveTab"] = "settings";
            return View("Index", state);
        }
    }
}
