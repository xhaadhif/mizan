# Mīzān (مِيزَان) v1.5 — Deed tracker

A lightweight, **100% offline-first** Islamic (**Sunni Shāfiʿī**) daily prayer, **Masjid TV display**, quantified deed, accountability, habit, Hilāl & Qiblah, and evening Muḥāsabah sanctuary for **Windows**, **macOS**, **Linux**, and **Android** — with **private Local Wi-Fi Sync** (zero cloud lock-in, zero accounts, zero ads) and built-in **official ACJU Sri Lanka prayer timetables** (all 13 zones / 28 districts) plus **Worldwide Astronomical calculation**.

---

## ⬇️ Download

| Device | Download | Then |
|---|---|---|
| **Android** | [**Mizan-Android.apk**](https://github.com/xhaadhif/mizan/raw/main/downloads/Mizan-Android.apk) | Open it on your phone and allow "Install from this source". |
| **Windows / macOS / Linux** | [**Mizan-Desktop-Windows-Mac-Linux.zip**](https://github.com/xhaadhif/mizan/raw/main/downloads/Mizan-Desktop-Windows-Mac-Linux.zip) | Unzip it, then follow the Quick Start below for your system. Needs Python 3. |

All downloads are also in the [`downloads/`](downloads/) folder.

---

## Quick Start

### 1. Windows PC (`Mizan.exe`)
- Double-click **`Mizan.exe`** (or **`Launch-Mizan.bat`**):
  - Opens Mīzān as a **native standalone Windows desktop app** (WebView2 dark titlebar + custom Mīzān scale icon, zero browser tabs).
  - Quietly starts the lightweight local Python 3 + SQLite server (`~15 MB` RAM) in the background and stores your private data locally in `data/mizan.db`.
- To stop the background sync server anytime, double-click **`Stop-Mizan.bat`**.

### 2. macOS (`Launch-Mizan.command`)
- First time: right-click **`Launch-Mizan.command`** → **Open** (or in Terminal run `chmod +x Launch-Mizan.command Stop-Mizan.command`).
- Automatically starts the local Python 3 + SQLite server and opens Mīzān in a clean standalone app window (Chrome / Edge / Brave `--app=` mode, or Safari / default browser fallback).
- To stop the background server anytime, double-click **`Stop-Mizan.command`**.

### 3. Linux (`launch-mizan.sh` & Desktop Menu Installer)
- Run in your extracted Mīzān folder:
  ```bash
  chmod +x launch-mizan.sh stop-mizan.sh install-linux-desktop.sh
  ./launch-mizan.sh
  ```
- Optional native application menu launcher (GNOME / KDE / XFCE / Hyprland):
  ```bash
  ./install-linux-desktop.sh
  ```
  Adds **Mīzān (مِيزَان)** with its SVG icon directly into `~/.local/share/applications/mizan.desktop`.
- To stop the background server anytime, run `./stop-mizan.sh`.

### 4. Android (`Mizan-Android.apk` — v1.5.0)
- Transfer **`Mizan-Android.apk`** to your Android phone (USB, Bluetooth, local Wi-Fi, or messaging).
- Tap the APK and allow **"Install from this source"** if prompted.
- Works **100% offline** immediately with built-in ACJU Sri Lanka zones, Worldwide calculation, native magnetometer **Qiblah Compass**, optional per-Ṣalāh **Notifications with authentic Prophetic ḥadīth** (with `ﷺ`), and per-prayer **Auto-Silent (Do Not Disturb)**.

---

## Masjid TV Mode (Wall Screen & Tilted Mobile Landscape)

Open **Prayer Display** (shortcut `D`) and click **TV Mode** (or press `F11` for Fullscreen):
- **16:9 Wall Display**: Bold Masjid crest, huge tabular live clock, Hijri date (English + vocalized Arabic) & Gregorian date, 5-Prayer **Adhān + Iqāmah** horizontal wall tiles, and **Saḥar · Sunrise · Ḍuḥā · Tahajjud · Tarāwīḥ** bottom bar.
- **Automatic Live Adhān → Iqāmah Countdown**: The moment a Farḍ prayer Adhān arrives, Masjid TV transitions automatically into a luminous full-attention Iqāmah screen (`أَقِيمُوا الصَّلَاة`, live `MM:SS` countdown, glowing progress bar, *"Straighten the rows · Silence mobile phones"*), then seamlessly returns to the Next Ṣalāh / Sunrise countdown once Iqāmah finishes.
- **Test Anytime**: Tap **Preview Iqāmah** to preview the live Iqāmah countdown screen immediately.
- **Tilted Mobile Landscape Ready**: Rotate any phone horizontally and every Display layout (**Masjid TV**, **Compact Grid**, **Compact List**, and **Split Studio**) scales cleanly into view with zero clipping.

---

## Private Local Wi-Fi Sync (Desktop ↔ Android)

1. Connect your desktop (Windows, macOS, or Linux) and Android phone to the **same home Wi-Fi**.
2. **Windows only (first time):** if Windows Firewall blocks your phone, double-click **`Allow-WiFi-Sync.bat`** to allow TCP port `8765` on **Private networks only**.
3. On Desktop, open **Settings & Sync** to view your **Local Wi-Fi URL** (e.g., `http://192.168.1.12:8765`), **6-Digit Pair PIN**, and **QR / Pair String**.
4. On Android, open **Settings & Sync**, enter the URL & 6-digit PIN (or paste the `mizan://...` pair string), and tap **Pair & Sync Now**.
5. Both devices remain **100% offline-first** and merge individual Farḍ ticks, Rawātib, daily subtasks, deeds, stakes, habits, tasks, Qaḍāʾ counts, and reflections cleanly without overwriting each other.

---

## What's New in v1.1

- **Safer Wi-Fi Sync**: other websites open in your browser can no longer read or change your Mīzān data through the local server; the 6-digit pair PIN now locks out for 15 minutes after 5 wrong attempts.
- **Smarter sync merging**: settings sync one by one, so changing your theme on the PC and your Iqāmah times on the phone no longer overwrite each other. Device clocks that run fast or slow can't win every merge anymore. (Update the PC and the phone together.)
- **Private backup credentials**: WebDAV passwords and cloud folder paths stay on the device that set them. They never sync and are never written into backup files.
- **Correct Shāfiʿī Rawātib count**: added the 2 rakʿahs before ʿIshāʾ, so "All Shāfiʿī" counts the full 22.
- **Refined Liquid Glass**: quieter glass, light-catching edges that are brightest at the top, and a cursor glow that lights the nearest edge instead of flashing whole card outlines.
- **Calmer bootup animations**: emblems now settle into place (no off-centre spinning or bouncing), and the Calligraphic Seal has a new centre mark.
- **Accessibility**: follows your device's "Reduce motion" setting (can be turned off in Settings → Motion), better contrast for small text, labels on icon-only buttons.
- **First-run choices**: pick Full Studio or Simple mode, and whether to use Points & Stakes (off by default for new installs).
- Fixed large empty gaps in Settings on phones.
- **Sky previews refreshed**: both the Horizon Arc and the 24h Earth Orbit now fill the card edge to edge at a steady size (no letterboxing or size jumps when the window, side dock or UI scale changes), dragging lines up exactly with the sun and orbit, scrubbing glides at the same speed on any screen, and the angular glass-slab shine is replaced by a soft glow around the sun or moon.
- **Hero card shine**: a softer, edgeless sheen with its own toggle (Settings → Hero Card Shine).
- **Subtle glow** is now genuinely subtle: a faint white wash instead of a tinted circle.

## Highlights of Mīzān v1.0

- **Celestial Sky & 175+ Handcrafted Icons**:
  - Optically unified prayer iconography (`Fajr`, `Sunrise`, `Ẓuhr`, `Jumuʿah`, `ʿAṣr`, `Maghrib`, `ʿIshāʾ`).
  - **175+ Lucide-aesthetic icons** with instant zero-jump live search across every icon picker.
  - Deeply refined **Horizon Arc** (layered drifting clouds, twilight tinting, twinkling starfield) and **24h Earth Orbit** (miniature Earth globe with drifting cloud veil, glowing elapsed orbital trail, and interactive scrubbing).
- **Multi-Layout Studio & 6 Pre-Built Presets**:
  - One-tap blueprints: **Mīzān Sanctuary**, **Daily Deeds Focus**, **Bento Studio**, **Editorial Manuscript**, **Monastic Zen**, and **Masjid Command**.
  - **4 Farḍ Checker Styles** directly on Today (`Classic Buttons`, `Daily Deeds Slanted Wing`, `Compact Horology Dock`, `Bento Sanctuary Grid`) and **4 Deed Card Styles** (`Classic`, `Slanted Wing`, `2-Col Bento`, `Minimal Editorial List`).
  - Workspace chrome controls: **Desktop Sidebar** (`Docked | Compact | Floating`), **Content Width** (`Focused | Balanced | Wide`), **Card Depth** (`Flat | Subtle | Elevated`), and **Liquid Glass Glow Size** (`Compact | Balanced | Wide`).
- **Quiet `+` Daily Subtasks Everywhere & Dynamic Shāfiʿī Rawātib**:
  - Minimal unobtrusive `+` icon trigger adds daily-resetting subtasks to **Farḍ Prayers**, **Daily Deeds**, **Good & Bad Habits**, and **Tasks** (showing a tiny `done/total` badge only when steps exist).
  - Hero progress ring dynamically reflects your chosen Rawātib mode: `X/5 Farḍ`, `X/5 Farḍ · Y/10 Sunnah` (Muʾakkadah), or `X/5 Farḍ · Y/22 Sunnah` (All Shāfiʿī).
- **Expanded Reflect & Evening Muḥāsabah**:
  - Five customizable & reorderable Reflect cards: **Evening Muḥāsabah**, **Guided Muḥāsabah Prompts**, **Sunnah Before Sleep Checklist** (6 authentic Prophetic nightly practices of Prophet Muhammad ﷺ), **7-Day Heart & Mood Rhythm + Streak**, and **Searchable Reflection Journal**.
- **20 Curated Themes, 7 Luxury Bootups & Smart Reduced Motion**:
  - Zero-lag cached-rect GPU proximity glow for **Pure Liquid Glass** and **Frutiger Aero** (`0%` idle CPU), gliding sliding-pill segmented switches, **7 Bootup Splash styles** (`Scales`, `Crescent`, `Zellige`, `Minimal`, `Astrolabe`, `Miḥrāb`, `Seal`), and **Smart Reduced Motion** (calms background ambient motion while keeping Bootup & progress bars alive).
- **Complete Worship Toolkit**:
  - **310+ Sri Lanka Masjids Directory**, Manual Iqāmah & Prayer Offset managers, **Hilāl Lunar Calendar** (`Ayyām al-Bīḍ`, Mon/Thu Sunnah fasts, Ramaḍān, ʿĪd, ʿArafah, ʿĀshūrāʾ), **Qiblah Finder**, **Misbaḥah** (`Space`), **Sakīnah Breath** (`B`), **Rewards & Muʿāqabah Stakes**, **Devotion Observatory (Progress)**, **Cross-Platform Cloud Auto-Backup** (Google Drive, iCloud Drive, MEGA, OneDrive, Dropbox, Nextcloud, WebDAV), global **`Ctrl+Z` / `Ctrl+Shift+Z` Undo/Redo**, and press **`?`** anytime for the **Keyboard Shortcuts Cheatsheet**.

---

## Sharing With Friends

To create a completely clean, fresh shareable release archive (automatically excluding your personal `data/`, Android keystores, and build files), run on Windows:
```powershell
.\Create-Shareable-Zip.ps1
```
This writes **`downloads/Mizan-Desktop-Windows-Mac-Linux.zip`** and copies **`Mizan-Android.apk`** into `downloads/`, ready to send to friends or commit so people can download them from GitHub.

---

## Building From Source

Mīzān is plain HTML/CSS/JavaScript (no build step) plus small native shells.

| Part | Folder | How to run / build |
|---|---|---|
| Web app (shared by all platforms) | `app/` | Served by the local server; open `http://127.0.0.1:8765` |
| Local server + Wi-Fi sync (Python 3, standard library only) | `pc/mizan_server.py` | `python pc/mizan_server.py` (options: `--port`, `--host`, `--data-dir`) |
| Windows desktop shell (WebView2, C#) | `pc/MizanDesktop.cs` | `pc/build_desktop.ps1` → `Mizan.exe`. Needs the [Microsoft.Web.WebView2](https://www.nuget.org/packages/Microsoft.Web.WebView2) NuGet package extracted to `pc/webview2_pkg/extracted/` |
| Android app (WebView, Java) | `android/` | `android/build_apk.ps1` → `Mizan-Android.apk`. Needs Android SDK build-tools 34 + platform 34 and JDK 17+; set `-SdkRoot` / `-JavaHome`. Signing password comes from `MIZAN_KEYSTORE_PASS` or `android/keystore.local.txt` (a new key is generated if none exists) |
| macOS / Linux launchers | repo root | `Launch-Mizan.command`, `launch-mizan.sh`, `install-linux-desktop.sh` |

**Running the tests:** `powershell -ExecutionPolicy Bypass -File tests\run-checks.ps1` runs the server security tests, the storage/sync unit tests and a UI smoke test of every tab at phone and desktop widths (needs Python 3 and Google Chrome).

Your personal data lives in `data/` (SQLite) on desktop and in the WebView's storage on Android. It is never part of the source tree.

## Attribution
- Official ACJU Sri Lanka prayer timetables sourced from the MIT-licensed [`thani-sh/prayer-time-lk`](https://github.com/thani-sh/prayer-time-lk) dataset.
- Built with love, privacy, and sincere duʿāʾ for the Ummah of Prophet Muhammad ﷺ.
