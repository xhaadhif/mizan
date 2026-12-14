#!/usr/bin/env bash
# Mīzān (مِيزَان) v1.0 — Linux One-Click Launcher

set -u
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=8765
URL="http://127.0.0.1:${PORT}"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Error: python3 is required. Install it via your package manager (e.g. sudo apt install python3)." >&2
  exit 1
fi

is_running() {
  python3 -c "import urllib.request; urllib.request.urlopen('${URL}/api/ping', timeout=1)" >/dev/null 2>&1
}

if ! is_running; then
  mkdir -p "$DIR/data"
  nohup python3 "$DIR/pc/mizan_server.py" --port "$PORT" >"$DIR/data/server.log" 2>&1 </dev/null &
  for _ in $(seq 1 32); do
    if is_running; then
      break
    fi
    sleep 0.25
  done
fi

BROWSER_CMD=""
for cand in chromium chromium-browser google-chrome google-chrome-stable brave-browser microsoft-edge microsoft-edge-stable; do
  if command -v "$cand" >/dev/null 2>&1; then
    BROWSER_CMD="$cand"
    break
  fi
done

if [ -n "$BROWSER_CMD" ]; then
  nohup "$BROWSER_CMD" --app="$URL" --new-window >/dev/null 2>&1 </dev/null &
elif command -v xdg-open >/dev/null 2>&1; then
  nohup xdg-open "$URL" >/dev/null 2>&1 </dev/null &
else
  echo "Mīzān is running at ${URL}"
fi
