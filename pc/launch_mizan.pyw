#!/usr/bin/env python3
"""
Mizan — Ultra-Light Desktop Launcher (Windows).
Starts the tiny background Python/SQLite server if not already running,
then opens Mizan in a clean frameless native app window (Edge/Chrome --app).
"""
import json
import os
import subprocess
import sys
import time
import urllib.request
import webbrowser
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SERVER_SCRIPT = BASE_DIR / "pc" / "mizan_server.py"
CONFIG_PATH = BASE_DIR / "data" / "server_config.json"
PROFILE_DIR = BASE_DIR / "data" / "desktop_window_profile"


def get_port():
    if CONFIG_PATH.exists():
        try:
            return int(json.loads(CONFIG_PATH.read_text(encoding="utf-8")).get("port", 8765))
        except Exception:
            pass
    return 8765


def is_running(port):
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/ping", timeout=0.6) as r:
            return r.status == 200
    except Exception:
        return False


def start_server(port):
    py = sys.executable
    # Prefer pythonw on Windows so zero console window pops up
    pyw = Path(py).with_name("pythonw.exe")
    exe = str(pyw) if pyw.exists() else py
    flags = 0x08000000 | 0x00000008  # CREATE_NO_WINDOW | DETACHED_PROCESS
    subprocess.Popen(
        [exe, str(SERVER_SCRIPT), "--port", str(port)],
        cwd=str(BASE_DIR),
        creationflags=flags if os.name == "nt" else 0,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for _ in range(30):
        if is_running(port):
            return True
        time.sleep(0.12)
    return False


def find_app_browser():
    candidates = [
        Path(os.environ.get("ProgramFiles(x86)", "")) / "Microsoft/Edge/Application/msedge.exe",
        Path(os.environ.get("ProgramFiles", "")) / "Microsoft/Edge/Application/msedge.exe",
        Path(os.environ.get("ProgramFiles", "")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("ProgramFiles(x86)", "")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("LOCALAPPDATA", "")) / "Google/Chrome/Application/chrome.exe",
    ]
    for c in candidates:
        if c.exists():
            return str(c)
    return None


def main():
    port = get_port()
    if not is_running(port):
        start_server(port)

    url = f"http://127.0.0.1:{port}"
    browser = find_app_browser()
    if browser:
        PROFILE_DIR.mkdir(parents=True, exist_ok=True)
        subprocess.Popen(
            [
                browser,
                f"--app={url}",
                "--window-size=1060,780",
                f"--user-data-dir={PROFILE_DIR}",
                "--no-first-run",
                "--no-default-browser-check",
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    else:
        webbrowser.open(url)


if __name__ == "__main__":
    main()
