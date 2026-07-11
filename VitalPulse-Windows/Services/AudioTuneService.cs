using System.IO;
using System.Media;
using VitalPulse.Windows.Models;

namespace VitalPulse.Windows.Services;
public sealed class AudioTuneService
{
    public void Play(string tuneId, int volume)
    {
        _ = Task.Run(() =>
        {
            try
            {
                using var stream = BuildWave(tuneId, volume / 100d);
                using var player = new SoundPlayer(stream); player.PlaySync();
            }
            catch { }
        });
    }
    private static MemoryStream BuildWave(string id, double volume)
    {
        const int rate = 44100;
        var notes = id switch
        {
            "gentle-harp" => new[] {(659d,.22),(523d,.22),(784d,.38)},
            "marimba-drop" => new[] {(784d,.15),(659d,.15),(523d,.28)},
            "digital-beep" => new[] {(880d,.12),(0d,.07),(880d,.12),(1047d,.18)},
            "cosmic-wave" => new[] {(220d,.35),(330d,.35),(440d,.45)},
            "morning-dew" => new[] {(523d,.16),(659d,.16),(784d,.16),(1047d,.30)},
            _ => new[] {(523d,.25),(659d,.25),(784d,.45)}
        };
        var samples = new List<short>();
        foreach (var (freq, dur) in notes)
        {
            int count=(int)(rate*dur);
            for(int i=0;i<count;i++)
            {
                double t=(double)i/rate, env=Math.Sin(Math.PI*i/count);
                double harmonic = freq == 0 ? 0 : Math.Sin(2*Math.PI*freq*t) + .24*Math.Sin(4*Math.PI*freq*t);
                samples.Add((short)(harmonic * env * volume * 8500));
            }
            samples.AddRange(new short[(int)(rate*.045)]);
        }
        var ms=new MemoryStream(); using(var bw=new BinaryWriter(ms, System.Text.Encoding.UTF8, true))
        {
            int bytes=samples.Count*2; bw.Write("RIFF"u8.ToArray()); bw.Write(36+bytes); bw.Write("WAVEfmt "u8.ToArray());
            bw.Write(16); bw.Write((short)1); bw.Write((short)1); bw.Write(rate); bw.Write(rate*2); bw.Write((short)2); bw.Write((short)16);
            bw.Write("data"u8.ToArray()); bw.Write(bytes); foreach(var s in samples) bw.Write(s);
        }
        ms.Position=0; return ms;
    }
}
