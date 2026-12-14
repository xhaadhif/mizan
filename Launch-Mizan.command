#!/usr/bin/env bash
# Mīzān (مِيزَان) v1.0 — macOS One-Click Launcher
# Double-click in Finder (first time: Right-click -> Open, or run: chmod +x Launch-Mizan.command)

set -u
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=8765
URL="http://127.0.0.1:${PORT}"

find_python() {
  for cand in python3 /opt/homebrew/bin/python3 /usr/local/bin/python3 /usr/bin/python3; do
    if command -v "$cand" >/dev/null 2>&1; then
      echo "$cand"
      return 0
    fi
  done
  return 1
}

PY="$(find_python || true)"
if [ -z "$PY" ]; then
  osascript -e 'display dialog "Python 3 is required to run Mīzān on macOS.\n\nInstall it from https://www.python.org or run: xcode-select --install" buttons {"OK"} default button 1 with title "Mīzān"' >/dev/null 2>&1 || true
  echo "Error: Python 3 was not found. Install Python 3 and try again."
  exit 1
fi

is_running() {
  "$PY" -c "import urllib.request; urllib.request.urlopen('${URL}/api/ping', timeout=1)" >/dev/null 2>&1
}

if ! is_running; then
  mkdir -p "$DIR/data"
  nohup "$PY" "$DIR/pc/mizan_server.py" --port "$PORT" >"$DIR/data/server.log" 2>&1 </dev/null &
  for _ in $(seq 1 32); do
    if is_running; then
      break
    fi
    sleep 0.25
  done
fi

if [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  nohup "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --app="$URL" --new-window >/dev/null 2>&1 &
elif [ -x "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" ]; then
  nohup "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" --app="$URL" --new-window >/dev/null 2>&1 &
elif [ -x "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" ]; then
  nohup "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" --app="$URL" --new-window >/dev/null 2>&1 &
elif [ -x "/Applications/Chromium.app/Contents/MacOS/Chromium" ]; then
  nohup "/Applications/Chromium.app/Contents/MacOS/Chromium" --app="$URL" --new-window >/dev/null 2>&1 &
else
  open "$URL"
fi
