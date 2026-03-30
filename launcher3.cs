using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;

class Program {
    static DateTime lastPingTime = DateTime.Now;

    static void Main() {
        try {
            Assembly assembly = Assembly.GetExecutingAssembly();
            byte[] rawBytes;
            
            using (Stream stream = assembly.GetManifestResourceStream("index.html")) {
                if (stream != null) {
                    using (MemoryStream ms = new MemoryStream()) {
                        stream.CopyTo(ms);
                        rawBytes = ms.ToArray();
                    }
                } else {
                    System.Windows.Forms.MessageBox.Show("Build error: index.html resource not found.", "Error");
                    return;
                }
            }

            // Inject Heartbeat Script into HTML so the server knows when the browser is closed
            string htmlString = Encoding.UTF8.GetString(rawBytes);
            string heartbeatScript = "<script>setInterval(function(){fetch('/ping').catch(function(){});}, 3000);</script>";
            if (htmlString.Contains("<head>")) {
                htmlString = htmlString.Replace("<head>", "<head>" + heartbeatScript);
            } else {
                htmlString = heartbeatScript + htmlString;
            }
            byte[] htmlBytes = Encoding.UTF8.GetBytes(htmlString);

            // Find a free port
            int port = 0;
            TcpListener l = new TcpListener(IPAddress.Loopback, 0);
            l.Start();
            port = ((IPEndPoint)l.LocalEndpoint).Port;
            l.Stop();

            HttpListener listener = new HttpListener();
            listener.Prefixes.Add(string.Format("http://127.0.0.1:{0}/", port));
            listener.Start();

            // Start HTTP Server Thread
            Thread serverThread = new Thread(() => {
                while (listener.IsListening) {
                    try {
                        HttpListenerContext context = listener.GetContext();
                        HttpListenerResponse response = context.Response;
                        HttpListenerRequest request = context.Request;

                        if (request.Url.AbsolutePath == "/ping") {
                            lastPingTime = DateTime.Now;
                            response.StatusCode = 200;
                            response.OutputStream.Close();
                            continue;
                        }

                        // Serve the index.html for all other requests
                        response.ContentType = "text/html";
                        response.OutputStream.Write(htmlBytes, 0, htmlBytes.Length);
                        response.OutputStream.Close();
                    } catch { }
                }
            });
            serverThread.IsBackground = true;
            serverThread.Start();

            // Setup Auto-exit Watchdog Thread
            Thread watchdogThread = new Thread(() => {
                // Give it 15 seconds initially to open the browser
                Thread.Sleep(15000);
                while (true) {
                    if ((DateTime.Now - lastPingTime).TotalSeconds > 10) {
                        // Edge window was closed, ping stopped. Exit the application.
                        Environment.Exit(0);
                    }
                    Thread.Sleep(2000);
                }
            });
            watchdogThread.IsBackground = true;
            watchdogThread.Start();

            string uri = string.Format("http://127.0.0.1:{0}/", port);
            
            Process browser = null;
            try {
                // Try to launch Edge in app mode
                browser = Process.Start("msedge.exe", "--app=\"" + uri + "\"");
            } catch {
                try {
                    // Fallback to Chrome in app mode
                    browser = Process.Start("chrome.exe", "--app=\"" + uri + "\"");
                } catch {
                    try {
                        // Fallback to default browser
                        browser = Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true });
                    } catch {
                        // Just open it
                        Process.Start("explorer.exe", uri);
                    }
                }
            }

            // Wait infinitely, the watchdog thread will call Environment.Exit(0) when done
            Thread.Sleep(Timeout.Infinite);
            
        } catch (Exception ex) {
            System.Windows.Forms.MessageBox.Show("Fatal Error: " + ex.Message, "Error");
        }
    }
}
