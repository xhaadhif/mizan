#!/usr/bin/env bash
# Mīzān (مِيزَان) v1.0 — Stop macOS Background Server

set -u
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=8765
PID_FILE="$DIR/data/server.pid"
STOPPED=0

if command -v python3 >/dev/null 2>&1; then
  if python3 -c "import urllib.request; urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:${PORT}/api/shutdown', method='POST'), timeout=2)" >/dev/null 2>&1; then
    STOPPED=1
  fi
fi

if [ -f "$PID_FILE" ]; then
  PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [ -n "$PID" ] && kill -0 "$PID" >/dev/null 2>&1; then
    kill "$PID" >/dev/null 2>&1 || true
    STOPPED=1
  fi
  rm -f "$PID_FILE"
fi

if [ "$STOPPED" -eq 1 ]; then
  echo "Mīzān background server stopped cleanly."
else
  echo "Mīzān server was not running."
fi
