using System;
using System.Diagnostics;
using System.IO;

class Program {
    static void Main() {
        string currentDir = AppDomain.CurrentDomain.BaseDirectory;
        string htmlPath = Path.Combine(currentDir, "index.html");
        
        if (!File.Exists(htmlPath)) {
            // Check if it's in dist/index.html (during development)
            htmlPath = Path.Combine(currentDir, "dist", "index.html");
        }

        if (File.Exists(htmlPath)) {
            string fileUri = "file:///" + htmlPath.Replace("\\", "/");
            try {
                // Try to launch Edge in app mode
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
        } else {
            // Basic error message if not found
            System.Windows.Forms.MessageBox.Show("Could not find index.html. Please ensure index.html is in the same folder as this application.", "Error", System.Windows.Forms.MessageBoxButtons.OK, System.Windows.Forms.MessageBoxIcon.Error);
        }
    }
}
