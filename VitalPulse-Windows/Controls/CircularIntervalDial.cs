using System.Globalization;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;

namespace VitalPulse.Windows.Controls;
public sealed class CircularIntervalDial : FrameworkElement
{
    public static readonly DependencyProperty ValueProperty=DependencyProperty.Register(nameof(Value),typeof(int),typeof(CircularIntervalDial),new FrameworkPropertyMetadata(45,FrameworkPropertyMetadataOptions.BindsTwoWayByDefault|FrameworkPropertyMetadataOptions.AffectsRender));
    public int Value { get=>(int)GetValue(ValueProperty); set=>SetValue(ValueProperty, Math.Clamp((int)Math.Round(value/5d)*5,5,120)); }
    public CircularIntervalDial(){ Width=300; Height=300; Cursor=Cursors.Hand; MouseDown+=Change; MouseMove+=(s,e)=>{if(e.LeftButton==MouseButtonState.Pressed)Change(s,e);}; MouseUp+=(_,_)=>ReleaseMouseCapture(); }
    private void Change(object sender, MouseEventArgs e)
    {
        var p=e.GetPosition(this); var c=new Point(ActualWidth/2,ActualHeight/2);
        double deg=(Math.Atan2(p.Y-c.Y,p.X-c.X)*180/Math.PI+90+360)%360;
        int step=(int)Math.Round(deg/15d); Value=step==0?120:step*5; CaptureMouse(); InvalidateVisual();
        if(e.LeftButton==MouseButtonState.Released)ReleaseMouseCapture();
    }
    protected override void OnRender(DrawingContext dc)
    {
        base.OnRender(dc); double w=ActualWidth,h=ActualHeight,r=Math.Min(w,h)/2-24; var c=new Point(w/2,h/2);
        dc.DrawEllipse(new SolidColorBrush(Color.FromRgb(247,249,253)),new Pen(new SolidColorBrush(Color.FromRgb(226,232,240)),1),c,r,r);
        for(int i=1;i<=24;i++)
        {
            int min=i*5; double a=i*15*Math.PI/180-Math.PI/2; bool q=min%15==0;
            double outer=r-10, inner=outer-(q?15:8); var pen=new Pen(new SolidColorBrush(q?Color.FromRgb(37,116,235):Color.FromRgb(178,190,206)),q?4:2){StartLineCap=PenLineCap.Round,EndLineCap=PenLineCap.Round};
            dc.DrawLine(pen,new(c.X+Math.Cos(a)*inner,c.Y+Math.Sin(a)*inner),new(c.X+Math.Cos(a)*outer,c.Y+Math.Sin(a)*outer));
        }
        double va=(Value==120?0:Value/5*15)*Math.PI/180-Math.PI/2; var accent=new SolidColorBrush(Color.FromRgb(37,116,235));
        dc.DrawLine(new Pen(accent,5){StartLineCap=PenLineCap.Round,EndLineCap=PenLineCap.Round},c,new(c.X+Math.Cos(va)*(r-48),c.Y+Math.Sin(va)*(r-48)));
        dc.DrawEllipse(accent,null,c,8,8);
        string label=Value<60?$"{Value} mins":Value==60?"1 hour":Value==120?"2 hours":$"1 hr {Value-60} mins";
        DrawCentered(dc,label,22,FontWeights.Bold,c.Y-15,Color.FromRgb(23,32,51)); DrawCentered(dc,"every",12,FontWeights.Normal,c.Y+17,Color.FromRgb(112,128,150));
    }
    private void DrawCentered(DrawingContext dc,string text,double size,FontWeight weight,double y,Color color)
    {
        var ft=new FormattedText(text,CultureInfo.CurrentCulture,FlowDirection.LeftToRight,new Typeface(new FontFamily("Segoe UI"),FontStyles.Normal,weight,FontStretches.Normal),size,new SolidColorBrush(color),VisualTreeHelper.GetDpi(this).PixelsPerDip);
        dc.DrawText(ft,new Point((ActualWidth-ft.Width)/2,y-ft.Height/2));
    }
}
