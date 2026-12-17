using System;
using System.IO;
using System.Diagnostics;
using System.Windows.Forms;
static class Vado {
 [STAThread] static void Main() {
  string page=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Jugar.html");
  if(!File.Exists(page)){MessageBox.Show("Mantén Jugar.html al lado de Vado.exe.","Los Sellos del Vado");return;}
  foreach(string folder in new[]{Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)})
  foreach(string relative in new[]{@"Google\Chrome\Application\chrome.exe",@"Microsoft\Edge\Application\msedge.exe"}){
   string app=Path.Combine(folder,relative);
   if(File.Exists(app)){
    try{Process.Start(new ProcessStartInfo(app,"--app=\""+new Uri(page).AbsoluteUri+"\" --start-maximized"){UseShellExecute=false});return;}catch(System.ComponentModel.Win32Exception){}
   }
  }
  Process.Start(new ProcessStartInfo(page){UseShellExecute=true});
 }
}