# VitalPulse - .NET (C#) Health & Wellness Reminder Application

**VitalPulse** is a modern, responsive web application built with **ASP.NET Core (.NET 8)** and vanilla JavaScript/CSS. It provides customizable reminders for daily hydration, standing up / physical resting, and eye strain reduction (20-20-20 rule).

---

## 🌟 Key Features

### 1. 💧 Hydration Reminder
* **Custom Intake Targets**: Configure how many glasses of water you drink per reminder (e.g., 1 glass = ~250ml) and your total daily goal (e.g., 8 glasses).
* **Apple Watch-Style Circular Dial**: An intuitive, interactive circular clock selector to adjust reminder intervals from **5 minutes up to 2 hours** (in 5-minute increments), with major tick marks at every 15-minute quarter.
* **Visual Progress Tracker**: Watch your daily intake fill up dynamically with an animated water glass grid and progress bar.

### 2. 🚶‍♂️ Standing & Physical Rest Reminder
* **Dedicated Interval Setter**: Uses the signature Apple Watch-style circular dial for seamless time interval adjustment.
* **Smart Eye Strain Integration**:
  * Features an **expandable dropdown section** (closed by default with a toggleable triangle indicator) for Eye Strain & Far-Distance Rest reminders.
  * **Independent Mode**: When enabled, set a distinct time interval for eye rest (e.g., every 20 minutes) with its own dedicated reminder tune.
  * **Unified Mode**: When disabled, both physical rest and eye rest trigger simultaneously using a single unified reminder tune (defaults to the standing rest tune), prompting a comprehensive physical and ocular break.

### 3. ⚙️ Settings & Audio Customization
* **Centralized Configuration**: Adjust all reminder intervals, target intakes, and notification behaviors from a dedicated Settings tab.
* **Custom Reminder Tunes**: Select individual, melodic audio alerts for each reminder type (**Hydration**, **Standing Rest**, and **Eye Strain**).
* **Web Audio Synthesis**: High-quality polyphonic melodic chimes generated dynamically using the Web Audio API—no external audio files required!

### 4. 🎨 Modern UI/UX
* **Collapsible Sidebar**: Sleek, toggleable navigation sidebar that smoothly transitions between icon-only mode (when collapsed) and full text-and-icon mode (when expanded).
* **Live Alarms & Notifications**: Interactive modal popups and audio alerts when timers expire, allowing quick logging of drinks or snoozing.

---

## 📁 Project Structure

```
VitalPulse/
├── HealthReminder.sln                     # .NET Solution File
├── preview.html                           # Standalone Live Demo Preview (All-in-One HTML/JS/CSS)
├── README.md                              # Documentation
└── src/
    └── HealthReminder.Web/                # ASP.NET Core MVC / Web API Application
        ├── HealthReminder.Web.csproj      # .NET 8 Project Configuration
        ├── Program.cs                     # Application Entry Point & Service Dependency Injection
        ├── appsettings.json               # Application Configuration
        ├── Models/                        # C# Domain Models
        │   ├── ReminderSettings.cs        # Reminder configuration & tune selection
        │   └── HydrationLog.cs            # Daily hydration tracking model
        ├── Services/                      # Backend Business Logic
        │   ├── IReminderService.cs        # Reminder & Log Service Interface
        │   └── InMemoryReminderService.cs # Thread-safe in-memory state store
        ├── Controllers/                   # MVC & API Controllers
        │   ├── HomeController.cs          # Main MVC View Controller
        │   └── Api/
        │       └── RemindersController.cs # REST API endpoints for frontend AJAX sync
        ├── Views/                         # Razor Views
        │   ├── _ViewImports.cshtml
        │   ├── _ViewStart.cshtml
        │   ├── Shared/
        │   │   └── _Layout.cshtml         # Master layout with collapsible sidebar
        │   └── Home/
        │       └── Index.cshtml           # Single-page dynamic interface view
        └── wwwroot/                       # Static Web Assets
            ├── css/
            │   └── site.css               # Clean, responsive CSS styling & themes
            └── js/
                ├── audio-tunes.js         # Web Audio API sound generator
                ├── circular-clock.js      # Apple Watch circular clock dial component
                └── app.js                 # Frontend application logic & timer engine
```

---

## 🚀 How to Run the Application

### Option A: Live Demo Preview (Instant View)
Open `preview.html` directly in any web browser or view it using the Arena viewer. This standalone file embeds all CSS, JavaScript, circular dial UI, Web Audio tunes, and simulation logic so you can experience the full functionality immediately!

### Option B: Running the .NET 8 Web Application
If you have the .NET 8 SDK installed on your local machine:
1. Open a terminal and navigate to the root directory containing `HealthReminder.sln`.
2. Run the application using the .NET CLI:
   ```bash
   dotnet run --project src/HealthReminder.Web/HealthReminder.Web.csproj
   ```
3. Open your browser and navigate to `http://localhost:5000` (or `https://localhost:5001`).

---

## 🛠️ Technology Stack
* **Backend**: .NET 8, ASP.NET Core MVC, C# REST API
* **Frontend**: Razor Views, Vanilla JavaScript (ES6+), HTML5, CSS3 Grid/Flexbox
* **Audio**: HTML5 Web Audio API (Synthesized polyphonic audio alerts)
* **Graphics**: Scalable Vector Graphics (SVG) & Canvas for circular clock dials
