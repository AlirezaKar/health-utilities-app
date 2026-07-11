using System.Windows.Threading;
using VitalPulse.Windows.Models;

namespace VitalPulse.Windows.Services;
public enum ReminderKind { Hydration, Standing, EyeStrain, Combined }
public sealed class ReminderEngine : IDisposable
{
    private readonly ReminderSettings _s; private readonly DispatcherTimer _timer;
    private DateTime _nextHydration, _nextStanding, _nextEye;
    public event Action<ReminderKind>? ReminderDue;
    public ReminderEngine(ReminderSettings settings)
    {
        _s=settings; ResetAll();
        _timer=new DispatcherTimer { Interval=TimeSpan.FromSeconds(1) }; _timer.Tick += Tick; _timer.Start();
        settings.PropertyChanged += (_, e) =>
        {
            if(e.PropertyName==nameof(settings.HydrationInterval)) _nextHydration=Next(settings.HydrationInterval);
            if(e.PropertyName==nameof(settings.StandingInterval)) _nextStanding=Next(settings.StandingInterval);
            if(e.PropertyName is nameof(settings.EyeInterval) or nameof(settings.EyeEnabled)) _nextEye=Next(settings.EyeInterval);
        };
    }
    public DateTime NextHydration => _nextHydration; public DateTime NextStanding => _nextStanding;
    public DateTime? NextEye => _s.EyeEnabled ? _nextEye : null;
    public void ResetAll() { _nextHydration=Next(_s.HydrationInterval); _nextStanding=Next(_s.StandingInterval); _nextEye=Next(_s.EyeInterval); }
    public void Snooze(ReminderKind kind, int minutes=5)
    {
        var n=DateTime.Now.AddMinutes(minutes);
        if(kind==ReminderKind.Hydration) _nextHydration=n;
        else if(kind==ReminderKind.EyeStrain) _nextEye=n;
        else _nextStanding=n;
    }
    private static DateTime Next(int min)=>DateTime.Now.AddMinutes(min);
    private void Tick(object? sender, EventArgs e)
    {
        var now=DateTime.Now;
        if(now>=_nextHydration){ _nextHydration=Next(_s.HydrationInterval); ReminderDue?.Invoke(ReminderKind.Hydration); }
        if(now>=_nextStanding){ _nextStanding=Next(_s.StandingInterval); ReminderDue?.Invoke(_s.EyeEnabled?ReminderKind.Standing:ReminderKind.Combined); }
        if(_s.EyeEnabled && now>=_nextEye){ _nextEye=Next(_s.EyeInterval); ReminderDue?.Invoke(ReminderKind.EyeStrain); }
    }
    public void Dispose()=>_timer.Stop();
}
