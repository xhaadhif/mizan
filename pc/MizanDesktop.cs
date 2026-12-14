using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace MizanDesktop
{
    static class Program
    {
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        private static extern bool SetDllDirectory(string lpPathName);

        [DllImport("user32.dll")]
        private static extern bool SetProcessDPIAware();

        private static string RuntimeDir;

        [STAThread]
        static void Main()
        {
            try { SetProcessDPIAware(); } catch { }

            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            RuntimeDir = Path.Combine(baseDir, "pc", "runtime");
            if (Directory.Exists(RuntimeDir))
            {
                try { SetDllDirectory(RuntimeDir); } catch { }
            }

            AppDomain.CurrentDomain.AssemblyResolve += (sender, args) =>
            {
                try
                {
                    string name = new AssemblyName(args.Name).Name + ".dll";
                    string candidate = Path.Combine(RuntimeDir, name);
                    if (File.Exists(candidate)) return Assembly.LoadFrom(candidate);
                }
                catch { }
                return null;
            };

            RunApp(baseDir);
        }

        // Separated so CLR resolves Microsoft.Web.WebView2 assemblies via AssemblyResolve before JITting MizanForm
        private static void RunApp(string baseDir)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new MizanForm(baseDir));
        }
    }

    public class MizanForm : Form
    {
        [DllImport("dwmapi.dll")]
        private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);

        private readonly string _baseDir;
        private readonly WebView2 _webView;
        private FormWindowState _prevWindowState = FormWindowState.Normal;
        private FormBorderStyle _prevBorderStyle = FormBorderStyle.Sizable;
        private bool _isFullscreen = false;

        public MizanForm(string baseDir)
        {
            _baseDir = baseDir;
            Text = "Mīzān مِيزَان — Daily Deeds & Sanctuary";
            Width = 1140;
            Height = 810;
            MinimumSize = new Size(420, 560);
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.FromArgb(9, 8, 11);
            KeyPreview = true;

            try
            {
                Icon exeIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
                if (exeIcon != null) Icon = exeIcon;
            }
            catch { }

            _webView = new WebView2
            {
                Dock = DockStyle.Fill,
                DefaultBackgroundColor = Color.FromArgb(9, 8, 11)
            };
            Controls.Add(_webView);

            HandleCreated += (s, e) => SetTitleBarTheme(true);
            Load += async (s, e) => await InitializeMizanAsync();
            SizeChanged += (s, e) =>
            {
                try
                {
                    if (_webView != null && !_webView.IsDisposed)
                    {
                        _webView.Bounds = ClientRectangle;
                        _webView.Invalidate();
                    }
                }
                catch { }
            };
            KeyDown += (s, e) =>
            {
                if (e.KeyCode == Keys.F11)
                {
                    SetFullscreen(!_isFullscreen);
                    e.Handled = true;
                }
                else if (e.KeyCode == Keys.Escape && _isFullscreen)
                {
                    SetFullscreen(false);
                }
            };
        }

        private void SetTitleBarTheme(bool dark)
        {
            try
            {
                int useDark = dark ? 1 : 0;
                // DWMWA_USE_IMMERSIVE_DARK_MODE = 20 (Win10 2004+ / Win11), fallback 19
                if (DwmSetWindowAttribute(Handle, 20, ref useDark, sizeof(int)) != 0)
                {
                    DwmSetWindowAttribute(Handle, 19, ref useDark, sizeof(int));
                }
            }
            catch { }
        }

        private void ApplyWebThemeBg(string hex, bool isLight)
        {
            try
            {
                if (!string.IsNullOrEmpty(hex))
                {
                    Color c = ColorTranslator.FromHtml(hex);
                    BackColor = c;
                    if (_webView != null && !_webView.IsDisposed)
                    {
                        _webView.DefaultBackgroundColor = c;
                    }
                }
                SetTitleBarTheme(!isLight);
            }
            catch { }
        }

        private void SetFullscreen(bool enable)
        {
            if (_isFullscreen == enable) return;
            _isFullscreen = enable;
            if (enable)
            {
                _prevWindowState = WindowState;
                _prevBorderStyle = FormBorderStyle;
                FormBorderStyle = FormBorderStyle.None;
                WindowState = FormWindowState.Normal;
                WindowState = FormWindowState.Maximized;
            }
            else
            {
                FormBorderStyle = _prevBorderStyle;
                WindowState = _prevWindowState;
            }
        }

        private int ReadPort()
        {
            try
            {
                string cfg = Path.Combine(_baseDir, "data", "server_config.json");
                if (File.Exists(cfg))
                {
                    string txt = File.ReadAllText(cfg);
                    Match m = Regex.Match(txt, "\"port\"\\s*:\\s*(\\d+)");
                    if (m.Success) return int.Parse(m.Groups[1].Value);
                }
            }
            catch { }
            return 8765;
        }

        private bool IsServerRunning(int port)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:" + port + "/api/ping");
                req.Timeout = 600;
                req.ReadWriteTimeout = 600;
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                {
                    return resp.StatusCode == HttpStatusCode.OK;
                }
            }
            catch
            {
                return false;
            }
        }

        private async Task EnsureServerStartedAsync(int port)
        {
            if (IsServerRunning(port)) return;

            string serverPy = Path.Combine(_baseDir, "pc", "mizan_server.py");
            if (!File.Exists(serverPy)) return;

            string[] pyCandidates = { "pythonw.exe", "python.exe", "pyw.exe", "py.exe" };
            bool launched = false;
            foreach (string py in pyCandidates)
            {
                try
                {
                    ProcessStartInfo psi = new ProcessStartInfo
                    {
                        FileName = py,
                        Arguments = "\"" + serverPy + "\" --port " + port,
                        WorkingDirectory = _baseDir,
                        UseShellExecute = false,
                        CreateNoWindow = true,
                        WindowStyle = ProcessWindowStyle.Hidden
                    };
                    Process.Start(psi);
                    launched = true;
                    break;
                }
                catch { }
            }

            if (launched)
            {
                for (int i = 0; i < 35; i++)
                {
                    if (IsServerRunning(port)) break;
                    await Task.Delay(120);
                }
            }
        }

        private async Task InitializeMizanAsync()
        {
            int port = ReadPort();
            await EnsureServerStartedAsync(port);

            string userDataDir = Path.Combine(_baseDir, "data", "webview2_profile");
            Directory.CreateDirectory(userDataDir);

            try
            {
                CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, userDataDir);
                await _webView.EnsureCoreWebView2Async(env);

                CoreWebView2 core = _webView.CoreWebView2;
                core.Settings.IsStatusBarEnabled = false;
                core.Settings.AreDefaultContextMenusEnabled = true;
                core.Settings.AreDevToolsEnabled = true;
                core.Settings.IsZoomControlEnabled = true;

                core.ContainsFullScreenElementChanged += (s, args) =>
                {
                    SetFullscreen(core.ContainsFullScreenElement);
                };

                core.NewWindowRequested += (s, args) =>
                {
                    args.Handled = true;
                    try { Process.Start(new ProcessStartInfo(args.Uri) { UseShellExecute = true }); } catch { }
                };

                core.WebMessageReceived += (s, args) =>
                {
                    try
                    {
                        string msg = args.TryGetWebMessageAsString();
                        if (!string.IsNullOrEmpty(msg) && msg.Contains("\"theme-bg\""))
                        {
                            Match hm = Regex.Match(msg, "\"hex\"\\s*:\\s*\"(#[0-9a-fA-F]{6})\"");
                            bool isLight = msg.Contains("\"isLight\":true");
                            if (hm.Success)
                            {
                                BeginInvoke((Action)(() => ApplyWebThemeBg(hm.Groups[1].Value, isLight)));
                            }
                        }
                    }
                    catch { }
                };

                core.Navigate("http://127.0.0.1:" + port + "/");
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Could not start Mīzān standalone window:\n" + ex.Message + "\n\nMake sure Microsoft WebView2 Runtime is installed.",
                    "Mīzān Desktop",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
        }
    }
}
