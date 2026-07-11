namespace VitalPulse.Windows.Models;
public sealed record TuneInfo(string Id, string Name, string Mood)
{
    public override string ToString() => $"{Name} — {Mood}";
    public static readonly TuneInfo[] All =
    {
        new("zen-chime", "Zen Chime", "Calm"), new("gentle-harp", "Gentle Harp", "Melodic"),
        new("marimba-drop", "Marimba Drop", "Vibrant"), new("digital-beep", "Watch Beep", "Modern"),
        new("cosmic-wave", "Cosmic Wave", "Ambient"), new("morning-dew", "Morning Dew", "Energizing")
    };
}
