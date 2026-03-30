using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;

class Program {
    static void Main() {
        try {
            // Read embedded resource
            Assembly assembly = Assembly.GetExecutingAssembly();
            
            // Extract to AppData to ensure it runs from a stable path (in case of strict browser policies)
            string appData = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
            string tempHtmlPath = Path.Combine(appData, "SchoolResultApp_Offline", "index.html");
            
            // Create directory if it doesn't exist
            string dir = Path.GetDirectoryName(tempHtmlPath);
            if (!Directory.Exists(dir)) {
                Directory.CreateDirectory(dir);
            }

            // The resource name is "index.html" based on compiler args
            using (Stream stream = assembly.GetManifestResourceStream("index.html")) {
                if (stream != null) {
                    using (FileStream fileStream = new FileStream(tempHtmlPath, FileMode.Create, FileAccess.Write)) {
                        stream.CopyTo(fileStream);
                    }
                } else {
                    System.Windows.Forms.MessageBox.Show("Build error: index.html resource not found inside the executable.", "Error", System.Windows.Forms.MessageBoxButtons.OK, System.Windows.Forms.MessageBoxIcon.Error);
                    return;
                }
            }

            string fileUri = "file:///" + tempHtmlPath.Replace("\\", "/");
            try {
                // Try to launch Edge in app mode (installed on all Win10/11)
                Process.Start("msedge.exe", "--app=\"" + fileUri + "\"");
            } catch {
                try {
                    // Fallback to Chrome in app mode
                    Process.Start("chrome.exe", "--app=\"" + fileUri + "\"");
                } catch {
                    // Fallback to default browser
                    Process.Start(new ProcessStartInfo(fileUri) { UseShellExecute = true });
                }
            }
        } catch (Exception ex) {
            System.Windows.Forms.MessageBox.Show("Fatal Error: " + ex.Message, "Error", System.Windows.Forms.MessageBoxButtons.OK, System.Windows.Forms.MessageBoxIcon.Error);
        }
    }
}
