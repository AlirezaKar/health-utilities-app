using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Effects;
using System.Windows.Threading;

namespace VitalPulse.Windows;
public sealed class ReminderPopup : Window
{
    public ReminderPopup(string title,string message,bool hydration,Action done,Action snooze)
    {
        Title="VitalPulse reminder"; Width=390; Height=230; WindowStyle=WindowStyle.None; AllowsTransparency=true; Background=Brushes.Transparent; ShowInTaskbar=false; Topmost=true; ResizeMode=ResizeMode.NoResize;
        var card=new Border { Background=Brushes.White,CornerRadius=new CornerRadius(18),Padding=new Thickness(24),BorderBrush=new SolidColorBrush(Color.FromRgb(224,231,241)),BorderThickness=new Thickness(1),Effect=new DropShadowEffect{BlurRadius=24,Opacity=.22,ShadowDepth=4} };
        var stack=new StackPanel(); card.Child=stack;
        stack.Children.Add(new TextBlock{Text="VITALPULSE",Foreground=new SolidColorBrush(Color.FromRgb(37,116,235)),FontWeight=FontWeights.Bold,FontSize=12});
        stack.Children.Add(new TextBlock{Text=title,Foreground=new SolidColorBrush(Color.FromRgb(23,32,51)),FontWeight=FontWeights.Bold,FontSize=23,Margin=new Thickness(0,7,0,4)});
        stack.Children.Add(new TextBlock{Text=message,Foreground=new SolidColorBrush(Color.FromRgb(91,106,128)),TextWrapping=TextWrapping.Wrap});
        var buttons=new StackPanel{Orientation=Orientation.Horizontal,HorizontalAlignment=HorizontalAlignment.Right,Margin=new Thickness(0,20,0,0)};
        var later=MakeButton("Snooze 5 min",new SolidColorBrush(Color.FromRgb(233,239,248)),new SolidColorBrush(Color.FromRgb(43,60,85))); later.Click+=(_,_)=>{snooze();Close();}; buttons.Children.Add(later);
        var ok=MakeButton(hydration?"Log & done":"Done",new SolidColorBrush(Color.FromRgb(37,116,235)),Brushes.White); ok.Margin=new Thickness(9,0,0,0); ok.Click+=(_,_)=>{done();Close();}; buttons.Children.Add(ok); stack.Children.Add(buttons); Content=card;
        Loaded+=(_,_)=>{var area=SystemParameters.WorkArea;Left=area.Right-Width-18;Top=area.Bottom-Height-18;};
        var closeTimer=new DispatcherTimer{Interval=TimeSpan.FromSeconds(30)}; closeTimer.Tick+=(_,_)=>{closeTimer.Stop();Close();}; closeTimer.Start(); Closed+=(_,_)=>closeTimer.Stop();
    }
    private static Button MakeButton(string text,Brush bg,Brush fg)=>new(){Content=text,Background=bg,Foreground=fg,Padding=new Thickness(14,9,14,9),BorderThickness=new Thickness(0),FontWeight=FontWeights.SemiBold,Cursor=System.Windows.Input.Cursors.Hand};
}
