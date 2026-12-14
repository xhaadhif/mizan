#!/usr/bin/env bash
# Mīzān (مِيزَان) v1.0 — Install Native Linux Application Menu Shortcut (.desktop)

set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
DESKTOP_FILE="${APP_DIR}/mizan.desktop"

chmod +x "$DIR/launch-mizan.sh" "$DIR/stop-mizan.sh"
mkdir -p "$APP_DIR"

cat >"$DESKTOP_FILE" <<EOF
[Desktop Entry]
Version=1.0
Type=Application
Name=Mīzān (مِيزَان)
GenericName=Daily Deeds & Prayer Sanctuary
Comment=Offline Sunni Shāfiʿī prayer, Masjid TV display, deeds, habits & reflection sanctuary
Exec="$DIR/launch-mizan.sh"
Icon=$DIR/app/icon.svg
Terminal=false
Categories=Utility;Office;
Keywords=Islam;Prayer;Salah;Shafii;Hijri;Habits;Mizan;
StartupNotify=true
EOF

chmod +x "$DESKTOP_FILE"
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$APP_DIR" >/dev/null 2>&1 || true
fi

echo "Installed Mīzān desktop launcher at: $DESKTOP_FILE"
echo "You can now launch Mīzān directly from your application menu."
