using System.ComponentModel;
using System.Drawing;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;
using VitalPulse.Windows.Models;
using VitalPulse.Windows.Services;
using Forms = System.Windows.Forms;

namespace VitalPulse.Windows;
public partial class MainWindow : Window
{
    private readonly SettingsService _storage = new();
    private readonly AudioTuneService _audio = new();
    private readonly ReminderEngine _engine;
    private readonly Forms.NotifyIcon _tray;
    private readonly DispatcherTimer _uiTimer;
    private bool _reallyExit, _sidebarOpen=true;
    public ReminderSettings Settings { get; }

    public MainWindow()
    {
        InitializeComponent();
        Settings=_storage.Load(); DataContext=Settings;
        GlassAmountCombo.ItemsSource = new[] { new GlassOption(1, "1 glass (250 ml)"), new GlassOption(2, "2 glasses (500 ml)"), new GlassOption(3, "3 glasses (750 ml)"), new GlassOption(4, "4 glasses (1 L)") };
        var intervals = Enumerable.Range(1, 24).Select(i => i * 5).ToArray();
        HydrationIntervalCombo.ItemsSource = intervals; StandingIntervalCombo.ItemsSource = intervals; EyeIntervalCombo.ItemsSource = intervals;
        HydrationTuneCombo.ItemsSource=TuneInfo.All; StandingTuneCombo.ItemsSource=TuneInfo.All; EyeTuneCombo.ItemsSource=TuneInfo.All;
        Settings.PropertyChanged+=SettingsChanged;
        _engine=new ReminderEngine(Settings); _engine.ReminderDue+=OnReminder;
        var trayIcon = Icon.ExtractAssociatedIcon(Environment.ProcessPath!) ?? SystemIcons.Application;
        _tray=new Forms.NotifyIcon { Icon=trayIcon, Visible=true, Text="VitalPulse — reminders running" };
        var menu=new Forms.ContextMenuStrip();
        menu.Items.Add("Open VitalPulse",null,(_,_)=>Dispatcher.Invoke(ShowFromTray));
        menu.Items.Add("Log one glass",null,(_,_)=>Dispatcher.Invoke(()=>Settings.GlassesToday++));
        menu.Items.Add(new Forms.ToolStripSeparator()); menu.Items.Add("Exit",null,(_,_)=>Dispatcher.Invoke(ExitApplication));
        _tray.ContextMenuStrip=menu; _tray.DoubleClick+=(_,_)=>Dispatcher.Invoke(ShowFromTray);
        _uiTimer=new DispatcherTimer { Interval=TimeSpan.FromSeconds(1) }; _uiTimer.Tick+=(_,_)=>UpdateCountdowns(); _uiTimer.Start();
        UpdateCountdowns();
    }
    private void SettingsChanged(object? sender, PropertyChangedEventArgs e)
    {
        _storage.Save(Settings);
        if(e.PropertyName==nameof(Settings.StartWithWindows)) { try { StartupService.SetEnabled(Settings.StartWithWindows); } catch { } }
    }
    private void OnReminder(ReminderKind kind)
    {
        string title, message, tune;
        switch(kind)
        {
            case ReminderKind.Hydration: title="Time to hydrate"; message=$"Drink {Settings.GlassesPerReminder} glass{(Settings.GlassesPerReminder==1?"":"es")} of water."; tune=Settings.HydrationTune; break;
            case ReminderKind.Standing: title="Stand and stretch"; message="Stand up, move gently and reset your posture."; tune=Settings.StandingTune; break;
            case ReminderKind.EyeStrain: title="Rest your eyes"; message="Close your eyes, blink slowly, then look far away."; tune=Settings.EyeTune; break;
            default: title="Complete rest break"; message="Stand and stretch. Close your eyes, blink, then look far away."; tune=Settings.StandingTune; break;
        }
        if(Settings.SoundEnabled) _audio.Play(tune,Settings.Volume);
        if(Settings.NotificationsEnabled)
        {
            _tray.BalloonTipTitle=title; _tray.BalloonTipText=message; _tray.BalloonTipIcon=Forms.ToolTipIcon.Info; _tray.ShowBalloonTip(8000);
            var popup=new ReminderPopup(title,message,kind==ReminderKind.Hydration,()=>{ Settings.GlassesToday+=Settings.GlassesPerReminder; },()=>_engine.Snooze(kind)); popup.Show();
        }
    }
    private void UpdateCountdowns()
    {
        Settings.ResetDailyIfNeeded(); NextHydrationText.Text=FormatRemaining(_engine.NextHydration-DateTime.Now); NextRestText.Text=FormatRemaining(_engine.NextStanding-DateTime.Now);
    }
    private static string FormatRemaining(TimeSpan t) => t.TotalSeconds<60?"< 1 min":t.TotalMinutes<60?$"{Math.Ceiling(t.TotalMinutes)} min":$"{(int)t.TotalHours}h {t.Minutes}m";
    private void ShowFromTray(){ Show(); WindowState=WindowState.Normal; Activate(); Topmost=true; Topmost=false; }
    private void ExitApplication(){ _reallyExit=true; _engine.Dispose(); _uiTimer.Stop(); _storage.Save(Settings); _tray.Visible=false; _tray.Dispose(); Application.Current.Shutdown(); }
    protected override void OnClosing(CancelEventArgs e)
    {
        if(!_reallyExit){ e.Cancel=true; Hide(); _tray.ShowBalloonTip(2500,"VitalPulse is still running","Your health reminders remain active here in the tray.",Forms.ToolTipIcon.Info); }
        base.OnClosing(e);
    }
    protected override void OnStateChanged(EventArgs e){ if(WindowState==WindowState.Minimized) Hide(); base.OnStateChanged(e); }
    private void Navigate(object sender,RoutedEventArgs e)
    {
        string page=(string)((Button)sender).Tag; DashboardPage.Visibility=page=="Dashboard"?Visibility.Visible:Visibility.Collapsed; HydrationPage.Visibility=page=="Hydration"?Visibility.Visible:Visibility.Collapsed; RestPage.Visibility=page=="Rest"?Visibility.Visible:Visibility.Collapsed; SettingsPage.Visibility=page=="Settings"?Visibility.Visible:Visibility.Collapsed; PageTitle.Text=page=="Rest"?"Rest & eyes":page;
    }
    private void ToggleSidebar(object sender,RoutedEventArgs e)
    {
        _sidebarOpen=!_sidebarOpen; SidebarColumn.Width=new GridLength(_sidebarOpen?220:68);
        var v=_sidebarOpen?Visibility.Visible:Visibility.Collapsed; BrandLabel.Visibility=v; DashboardLabel.Visibility=v; HydrationLabel.Visibility=v; RestLabel.Visibility=v; SettingsLabel.Visibility=v; CollapseLabel.Visibility=v; CollapseIcon.Text=_sidebarOpen?"◀":"▶";
    }
    private void LogWater(object sender,RoutedEventArgs e){ Settings.GlassesToday+=Settings.GlassesPerReminder; }
    private void PreviewHydration(object sender,RoutedEventArgs e)=>_audio.Play(Settings.HydrationTune,Settings.Volume);
    private void PreviewStanding(object sender,RoutedEventArgs e)=>_audio.Play(Settings.StandingTune,Settings.Volume);
    private void PreviewEye(object sender,RoutedEventArgs e)=>_audio.Play(Settings.EyeTune,Settings.Volume);
    private sealed record GlassOption(int Value, string Label);
}
