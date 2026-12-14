#!/usr/bin/env python3
"""
Mizan — Ultra-Lightweight Local PC Server & Private Wi-Fi Sync Engine.
Pure Python 3 standard library + SQLite. Zero external dependencies.
"""

import argparse
import base64
import datetime
import http.server
import json
import os
import re
import secrets
import shutil
import socket
import socketserver
import sqlite3
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
APP_DIR = BASE_DIR / "app"
DATA_DIR = BASE_DIR / "data"
BACKUP_DIR = DATA_DIR / "backups"
SNAPSHOT_DIR = BACKUP_DIR / "snapshots"
BACKUP_CFG_PATH = DATA_DIR / "backup_config.json"
DB_PATH = DATA_DIR / "mizan.db"
CONFIG_PATH = DATA_DIR / "server_config.json"
PID_PATH = DATA_DIR / "server.pid"

DB_LOCK = threading.Lock()


def ensure_dirs():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    SNAPSHOT_DIR.mkdir(parents=True, exist_ok=True)


def load_or_create_config(port_override=None):
    ensure_dirs()
    cfg = {}
    if CONFIG_PATH.exists():
        try:
            cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
        except Exception:
            cfg = {}
    changed = False
    if "token" not in cfg or not cfg["token"]:
        # 6-digit numeric pair PIN (easy to type on Android!) + internal device id
        cfg["token"] = f"{secrets.randbelow(900000) + 100000}"
        changed = True
    if "serverId" not in cfg:
        cfg["serverId"] = f"pc-{secrets.token_hex(4)}"
        changed = True
    if "port" not in cfg:
        cfg["port"] = 8765
        changed = True
    if port_override is not None and cfg["port"] != port_override:
        cfg["port"] = port_override
        changed = True
    if changed:
        CONFIG_PATH.write_text(json.dumps(cfg, indent=2), encoding="utf-8")
    return cfg


def init_db():
    ensure_dirs()
    with DB_LOCK:
        conn = sqlite3.connect(str(DB_PATH))
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA synchronous=NORMAL;")
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS records (
                id TEXT PRIMARY KEY,
                type TEXT NOT NULL,
                data TEXT NOT NULL,
                updated_at INTEGER NOT NULL,
                deleted INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_records_updated ON records(updated_at)"
        )
        conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_records_type ON records(type)"
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sync_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_name TEXT,
                client_ip TEXT,
                received_count INTEGER,
                sent_count INTEGER,
                synced_at INTEGER
            )
            """
        )
        conn.commit()
        conn.close()
    maybe_daily_backup()


def maybe_daily_backup():
    if not DB_PATH.exists():
        return
    today_tag = datetime.date.today().isoformat()
    target = BACKUP_DIR / f"mizan-{today_tag}.db"
    if not target.exists():
        try:
            shutil.copy2(DB_PATH, target)
            # Keep last 14 daily backups
            backups = sorted(BACKUP_DIR.glob("mizan-*.db"))
            for old in backups[:-14]:
                old.unlink(missing_ok=True)
        except Exception:
            pass


def get_lan_ips():
    ips = []
    # Primary outbound interface detection
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(0.5)
        s.connect(("8.8.8.8", 80))
        primary = s.getsockname()[0]
        s.close()
        if primary and not primary.startswith("127."):
            ips.append(primary)
    except Exception:
        pass
    # Also scan host addresses
    try:
        hostname = socket.gethostname()
        for info in socket.getaddrinfo(hostname, None, socket.AF_INET):
            ip = info[4][0]
            if ip and not ip.startswith("127.") and ip not in ips:
                ips.append(ip)
    except Exception:
        pass
    return ips


def now_ms():
    return int(time.time() * 1000)


# =========================================================================
# SMART CLOUD & LOCAL AUTO-BACKUP ENGINE (Google Drive / MEGA / OneDrive / WebDAV)
# =========================================================================
DEFAULT_BACKUP_CFG = {
    "enabled": True,
    "frequency": "daily",        # "off" | "daily" | "weekly"
    "time": "22:00",
    "weeklyDay": 5,              # 0=Sun..6=Sat (5=Friday)
    "autoPruneOlderThanWeek": False,
    "cloudProvider": "none",     # "none" | "gdrive-folder" | "mega-folder" | "onedrive-folder" | "dropbox-folder" | "custom-folder" | "webdav"
    "cloudFolderPath": "",
    "webdavUrl": "",
    "webdavUser": "",
    "webdavPass": "",
    "lastBackupDate": "",
    "lastBackupAt": 0,
    "lastBackupFile": "",
    "lastCloudError": "",
}


def load_backup_config():
    ensure_dirs()
    cfg = dict(DEFAULT_BACKUP_CFG)
    if BACKUP_CFG_PATH.exists():
        try:
            saved = json.loads(BACKUP_CFG_PATH.read_text(encoding="utf-8"))
            if isinstance(saved, dict):
                cfg.update(saved)
        except Exception:
            pass
    return cfg


def save_backup_config(patch):
    cfg = load_backup_config()
    if isinstance(patch, dict):
        for k, v in patch.items():
            if k in DEFAULT_BACKUP_CFG:
                cfg[k] = v
    ensure_dirs()
    BACKUP_CFG_PATH.write_text(json.dumps(cfg, indent=2), encoding="utf-8")
    return cfg


def detect_cloud_folders():
    """Auto-detect installed cloud sync folders across Windows, macOS & Linux."""
    home = Path.home()
    found = []
    seen = set()

    def add(provider_id, label, path_obj):
        try:
            p = Path(path_obj)
            key = str(p).lower()
            if p.exists() and p.is_dir() and key not in seen:
                seen.add(key)
                found.append({"provider": provider_id, "label": label, "path": str(p)})
        except Exception:
            pass

    if sys.platform == "win32":
        # Google Drive for Desktop (virtual drive letters G:\My Drive, H:\My Drive, or user folder)
        for drv in ("G", "H", "I", "F", "E"):
            add("gdrive-folder", f"Google Drive ({drv}:\\My Drive)", f"{drv}:\\My Drive")
        add("gdrive-folder", "Google Drive (Home)", home / "Google Drive")
        add("gdrive-folder", "Google Drive (My Drive)", home / "My Drive")
        add("mega-folder", "MEGA Sync Folder", home / "MEGA")
        add("mega-folder", "MEGAsync Folder", home / "MEGAsync")
        add("mega-folder", "MEGA (Documents)", home / "Documents" / "MEGA")
        if os.environ.get("OneDrive"):
            add("onedrive-folder", "Microsoft OneDrive", os.environ["OneDrive"])
        add("onedrive-folder", "Microsoft OneDrive", home / "OneDrive")
        add("dropbox-folder", "Dropbox", home / "Dropbox")
        add("custom-folder", "Nextcloud", home / "Nextcloud")
    elif sys.platform == "darwin":
        # macOS CloudStorage providers (Google Drive, OneDrive, Dropbox) + iCloud Drive
        cloud_storage = home / "Library" / "CloudStorage"
        if cloud_storage.exists() and cloud_storage.is_dir():
            for gd in sorted(cloud_storage.glob("GoogleDrive*")):
                my_drive = gd / "My Drive"
                add("gdrive-folder", f"Google Drive ({gd.name})", my_drive if my_drive.exists() else gd)
            for od in sorted(cloud_storage.glob("OneDrive*")):
                add("onedrive-folder", f"Microsoft OneDrive ({od.name})", od)
            for dbx in sorted(cloud_storage.glob("Dropbox*")):
                add("dropbox-folder", f"Dropbox ({dbx.name})", dbx)
        add("custom-folder", "iCloud Drive", home / "Library" / "Mobile Documents" / "com~apple~CloudDocs")
        add("gdrive-folder", "Google Drive", home / "Google Drive")
        add("mega-folder", "MEGA Sync Folder", home / "MEGA")
        add("mega-folder", "MEGAsync Folder", home / "MEGAsync")
        add("dropbox-folder", "Dropbox", home / "Dropbox")
        add("onedrive-folder", "Microsoft OneDrive", home / "OneDrive")
        add("custom-folder", "Nextcloud", home / "Nextcloud")
    else:
        # Linux / POSIX desktop cloud folders
        add("mega-folder", "MEGA Sync Folder", home / "MEGA")
        add("mega-folder", "MEGAsync Folder", home / "MEGAsync")
        add("dropbox-folder", "Dropbox", home / "Dropbox")
        add("custom-folder", "Nextcloud", home / "Nextcloud")
        add("onedrive-folder", "Microsoft OneDrive", home / "OneDrive")
        add("gdrive-folder", "Google Drive", home / "Google Drive")
        add("custom-folder", "pCloud Drive", home / "pCloudDrive")

    return found


def _get_cloud_backup_dir(cfg):
    raw = (cfg.get("cloudFolderPath") or "").strip()
    if not raw:
        return None
    p = Path(raw)
    if p.name.lower() == "mizan backups":
        return p
    return p / "Mizan Backups"


def _upload_webdav(cfg, filename, payload_bytes):
    base_url = (cfg.get("webdavUrl") or "").strip().rstrip("/")
    if not base_url:
        return False, "No WebDAV URL configured"
    target = f"{base_url}/{urllib.parse.quote(filename)}"
    req = urllib.request.Request(target, data=payload_bytes, method="PUT")
    req.add_header("Content-Type", "application/json")
    user = (cfg.get("webdavUser") or "").strip()
    pw = cfg.get("webdavPass") or ""
    if user:
        tok = base64.b64encode(f"{user}:{pw}".encode("utf-8")).decode("ascii")
        req.add_header("Authorization", f"Basic {tok}")
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return (200 <= resp.status < 300), ""
    except Exception as e:
        return False, str(e)


def get_all_db_records():
    with DB_LOCK:
        conn = sqlite3.connect(str(DB_PATH))
        conn.row_factory = sqlite3.Row
        rows = conn.execute("SELECT id, type, data, updated_at, deleted FROM records").fetchall()
        conn.close()
    out = []
    for row in rows:
        try:
            d = json.loads(row["data"])
        except Exception:
            d = {}
        out.append({
            "id": row["id"],
            "type": row["type"],
            "data": d,
            "updatedAt": row["updated_at"],
            "deleted": bool(row["deleted"]),
        })
    return out


def _scrub_secrets(rec):
    """Never write device credentials (e.g. WebDAV password) into backup files."""
    try:
        if isinstance(rec, dict) and isinstance(rec.get("data"), dict):
            data = rec["data"]
            if isinstance(data.get("backupConfig"), dict) and data["backupConfig"].get("webdavPass"):
                rec = dict(rec)
                rec["data"] = dict(data)
                rec["data"]["backupConfig"] = dict(data["backupConfig"], webdavPass="")
    except Exception:
        pass
    return rec


def create_backup_snapshot(records_override=None, label="manual"):
    ensure_dirs()
    cfg = load_backup_config()
    records = records_override if isinstance(records_override, list) and len(records_override) > 0 else get_all_db_records()
    records = [_scrub_secrets(r) for r in records]
    now_dt = datetime.datetime.now()
    ts_str = now_dt.strftime("%Y-%m-%d_%H-%M-%S")
    safe_lbl = re.sub(r"[^a-z0-9_-]", "", str(label or "manual").lower())[:12] or "manual"
    filename = f"mizan-backup-{ts_str}-{safe_lbl}.json"

    payload_obj = {
        "app": "Mizan",
        "version": "1.1.0",
        "kind": safe_lbl,
        "exportedAt": now_ms(),
        "recordCount": len(records),
        "records": records,
    }
    # Compact minified JSON keeps backup files super light (~15–35 KB)
    raw_bytes = json.dumps(payload_obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")

    local_path = SNAPSHOT_DIR / filename
    local_path.write_bytes(raw_bytes)

    cloud_saved = False
    cloud_err = ""
    cloud_path_str = ""
    prov = cfg.get("cloudProvider", "none")

    if prov == "webdav" and (cfg.get("webdavUrl") or "").strip():
        ok, err = _upload_webdav(cfg, filename, raw_bytes)
        cloud_saved = ok
        cloud_err = err
        cloud_path_str = cfg.get("webdavUrl", "")
    elif prov != "none" and (cfg.get("cloudFolderPath") or "").strip():
        try:
            cdir = _get_cloud_backup_dir(cfg)
            cdir.mkdir(parents=True, exist_ok=True)
            cfile = cdir / filename
            cfile.write_bytes(raw_bytes)
            cloud_saved = True
            cloud_path_str = str(cfile)
        except Exception as e:
            cloud_err = str(e)

    pruned = None
    if cfg.get("autoPruneOlderThanWeek"):
        pruned = prune_old_backups(7)

    save_backup_config({
        "lastBackupDate": now_dt.date().isoformat(),
        "lastBackupAt": now_ms(),
        "lastBackupFile": filename,
        "lastCloudError": cloud_err,
    })

    return {
        "ok": True,
        "filename": filename,
        "sizeKB": round(len(raw_bytes) / 1024.0, 1),
        "recordCount": len(records),
        "localPath": str(local_path),
        "cloudSaved": cloud_saved,
        "cloudPath": cloud_path_str,
        "cloudError": cloud_err,
        "pruned": pruned,
    }


def list_backup_snapshots():
    ensure_dirs()
    cfg = load_backup_config()
    by_name = {}
    now_sec = time.time()

    def scan_dir(dpath, is_cloud):
        if not dpath or not dpath.exists():
            return
        for fp in dpath.glob("mizan-backup-*.json"):
            try:
                st = fp.stat()
                name = fp.name
                entry = by_name.get(name)
                if not entry:
                    rec_cnt = 0
                    kind = "backup"
                    try:
                        meta = json.loads(fp.read_text(encoding="utf-8"))
                        rec_cnt = int(meta.get("recordCount") or len(meta.get("records") or []))
                        kind = str(meta.get("kind") or "backup")
                    except Exception:
                        pass
                    entry = {
                        "filename": name,
                        "mtimeMs": int(st.st_mtime * 1000),
                        "ageDays": round(max(0.0, (now_sec - st.st_mtime) / 86400.0), 1),
                        "sizeKB": round(st.st_size / 1024.0, 1),
                        "recordCount": rec_cnt,
                        "kind": kind,
                        "inLocal": False,
                        "inCloud": False,
                    }
                    by_name[name] = entry
                if is_cloud:
                    entry["inCloud"] = True
                else:
                    entry["inLocal"] = True
            except Exception:
                pass

    scan_dir(SNAPSHOT_DIR, False)
    cdir = _get_cloud_backup_dir(cfg)
    if cdir:
        scan_dir(cdir, True)

    items = sorted(by_name.values(), key=lambda x: x["mtimeMs"], reverse=True)
    return items


def read_backup_snapshot(filename):
    safe_name = Path(str(filename or "")).name
    if not safe_name.startswith("mizan-backup-") or not safe_name.endswith(".json"):
        return {"ok": False, "error": "Invalid backup filename"}
    cfg = load_backup_config()
    candidates = [SNAPSHOT_DIR / safe_name]
    cdir = _get_cloud_backup_dir(cfg)
    if cdir:
        candidates.append(cdir / safe_name)
    for fp in candidates:
        if fp.exists():
            try:
                parsed = json.loads(fp.read_text(encoding="utf-8"))
                recs = parsed.get("records", []) if isinstance(parsed, dict) else []
                return {
                    "ok": True,
                    "filename": safe_name,
                    "exportedAt": parsed.get("exportedAt", 0),
                    "recordCount": len(recs),
                    "records": recs,
                }
            except Exception as e:
                return {"ok": False, "error": str(e)}
    return {"ok": False, "error": "Backup file not found"}


def prune_old_backups(keep_days=7):
    ensure_dirs()
    cfg = load_backup_config()
    cutoff = time.time() - max(1, int(keep_days)) * 86400
    del_local = 0
    del_cloud = 0

    for fp in SNAPSHOT_DIR.glob("mizan-backup-*.json"):
        try:
            if fp.stat().st_mtime < cutoff:
                fp.unlink(missing_ok=True)
                del_local += 1
        except Exception:
            pass

    cdir = _get_cloud_backup_dir(cfg)
    if cdir and cdir.exists():
        for fp in cdir.glob("mizan-backup-*.json"):
            try:
                if fp.stat().st_mtime < cutoff:
                    fp.unlink(missing_ok=True)
                    del_cloud += 1
            except Exception:
                pass

    return {"ok": True, "deletedLocal": del_local, "deletedCloud": del_cloud, "totalDeleted": del_local + del_cloud}


def delete_backup_snapshot(filename):
    safe_name = Path(str(filename or "")).name
    if not safe_name.startswith("mizan-backup-") or not safe_name.endswith(".json"):
        return {"ok": False, "error": "Invalid filename"}
    cfg = load_backup_config()
    removed = False
    for fp in [SNAPSHOT_DIR / safe_name, (_get_cloud_backup_dir(cfg) / safe_name) if _get_cloud_backup_dir(cfg) else None]:
        if fp and fp.exists():
            try:
                fp.unlink()
                removed = True
            except Exception:
                pass
    return {"ok": removed}


def pick_folder_dialog():
    """Open native OS folder picker across Windows (PowerShell), macOS (osascript) & Linux (zenity/kdialog)."""
    prompt_title = "Select Mizan Backup Cloud Folder"
    no_win = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    try:
        if sys.platform == "win32":
            ps_script = (
                "Add-Type -AssemblyName System.Windows.Forms; "
                "$d = New-Object System.Windows.Forms.FolderBrowserDialog; "
                f"$d.Description = '{prompt_title}'; "
                "$d.ShowNewFolderButton = $true; "
                "if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { "
                "Write-Output $d.SelectedPath }"
            )
            res = subprocess.run(
                ["powershell", "-NoProfile", "-STA", "-Command", ps_script],
                capture_output=True,
                text=True,
                timeout=120,
                creationflags=no_win,
            )
            chosen = (res.stdout or "").strip()
            if chosen:
                return {"ok": True, "path": chosen}
            if res.returncode == 0:
                return {"ok": False, "path": ""}
        elif sys.platform == "darwin":
            res = subprocess.run(
                [
                    "osascript",
                    "-e",
                    f'POSIX path of (choose folder with prompt "{prompt_title}")',
                ],
                capture_output=True,
                text=True,
                timeout=120,
            )
            chosen = (res.stdout or "").strip().rstrip("/")
            if chosen:
                return {"ok": True, "path": chosen}
            return {"ok": False, "path": ""}
        else:
            if shutil.which("zenity"):
                res = subprocess.run(
                    [
                        "zenity",
                        "--file-selection",
                        "--directory",
                        f"--title={prompt_title}",
                    ],
                    capture_output=True,
                    text=True,
                    timeout=120,
                )
                chosen = (res.stdout or "").strip()
                return {"ok": bool(chosen), "path": chosen}
            if shutil.which("kdialog"):
                res = subprocess.run(
                    [
                        "kdialog",
                        "--getexistingdirectory",
                        str(Path.home()),
                        prompt_title,
                    ],
                    capture_output=True,
                    text=True,
                    timeout=120,
                )
                chosen = (res.stdout or "").strip()
                return {"ok": bool(chosen), "path": chosen}

        # Universal fallback via tkinter if available
        code = (
            "import tkinter as tk; from tkinter import filedialog; "
            "r = tk.Tk(); r.withdraw(); r.attributes('-topmost', True); "
            f"p = filedialog.askdirectory(title='{prompt_title}'); "
            "print(p or ''); r.destroy()"
        )
        res = subprocess.run(
            [sys.executable, "-c", code],
            capture_output=True,
            text=True,
            timeout=120,
            creationflags=no_win,
        )
        chosen = (res.stdout or "").strip()
        return {"ok": bool(chosen), "path": chosen}
    except Exception as e:
        return {"ok": False, "error": str(e), "path": ""}


def pick_folder_native():
    """Backwards-compatible alias for pick_folder_dialog()."""
    return pick_folder_dialog()


def send_native_notification(title, body, subtitle=""):
    """
    Fire a lightweight, non-blocking native desktop notification across Windows,
    macOS, and Linux. Always returns immediately without blocking the HTTP server.
    """
    clean_title = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", str(title or "Mīzān")).strip()[:140] or "Mīzān"
    clean_body = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", str(body or "")).strip()[:400]
    clean_sub = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", str(subtitle or "")).strip()[:140]
    full_body = f"{clean_sub} — {clean_body}" if (clean_sub and clean_body) else (clean_body or clean_sub or "Time for Ṣalāh")
    no_win = getattr(subprocess, "CREATE_NO_WINDOW", 0)

    try:
        if sys.platform == "win32":
            ico_path = BASE_DIR / "pc" / "mizan.ico"
            ps_script = (
                "Add-Type -AssemblyName System.Windows.Forms; "
                "Add-Type -AssemblyName System.Drawing; "
                "$n = New-Object System.Windows.Forms.NotifyIcon; "
                "$ip = $env:MIZAN_NOTIF_ICO; "
                "if ($ip -and (Test-Path -LiteralPath $ip)) { "
                "try { $n.Icon = New-Object System.Drawing.Icon($ip) } "
                "catch { $n.Icon = [System.Drawing.SystemIcons]::Information } "
                "} else { $n.Icon = [System.Drawing.SystemIcons]::Information }; "
                "$n.Text = 'Mizan'; "
                "$n.Visible = $true; "
                "$n.ShowBalloonTip(6500, $env:MIZAN_NOTIF_TITLE, $env:MIZAN_NOTIF_BODY, [System.Windows.Forms.ToolTipIcon]::None); "
                "Start-Sleep -Seconds 7; "
                "$n.Visible = $false; "
                "$n.Dispose();"
            )
            env = dict(os.environ)
            env["MIZAN_NOTIF_TITLE"] = clean_title
            env["MIZAN_NOTIF_BODY"] = full_body
            env["MIZAN_NOTIF_ICO"] = str(ico_path) if ico_path.exists() else ""
            subprocess.Popen(
                ["powershell", "-NoProfile", "-Command", ps_script],
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                env=env,
                creationflags=no_win,
            )
            return {"ok": True, "platform": sys.platform, "dispatched": True}

        if sys.platform == "darwin":
            script = (
                "on run argv\n"
                "  set t to item 1 of argv\n"
                "  set b to item 2 of argv\n"
                "  set s to item 3 of argv\n"
                '  if s is not "" then\n'
                "    display notification b with title t subtitle s\n"
                "  else\n"
                "    display notification b with title t\n"
                "  end if\n"
                "end run"
            )
            subprocess.Popen(
                ["osascript", "-e", script, clean_title, clean_body or full_body, clean_sub],
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            return {"ok": True, "platform": sys.platform, "dispatched": True}

        # Linux / POSIX desktop notification via notify-send if installed
        if shutil.which("notify-send"):
            subprocess.Popen(
                ["notify-send", "-a", "Mīzān", "-t", "7000", clean_title, full_body],
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            return {"ok": True, "platform": sys.platform, "dispatched": True}
        return {"ok": True, "platform": sys.platform, "dispatched": False}
    except Exception as e:
        return {"ok": False, "platform": sys.platform, "error": str(e)}


def start_backup_scheduler():
    def _loop():
        while True:
            try:
                time.sleep(45)
                cfg = load_backup_config()
                freq = cfg.get("frequency", "off")
                if not cfg.get("enabled") or freq == "off":
                    continue
                now_dt = datetime.datetime.now()
                today_iso = now_dt.date().isoformat()
                if cfg.get("lastBackupDate") == today_iso:
                    continue
                if freq == "weekly":
                    # JS weekday 0=Sun..6=Sat -> Python weekday 0=Mon..6=Sun
                    js_dow = (now_dt.weekday() + 1) % 7
                    if js_dow != int(cfg.get("weeklyDay", 5)):
                        continue
                target_hm = (cfg.get("time") or "22:00").split(":")
                th = int(target_hm[0]) if len(target_hm) >= 1 else 22
                tm = int(target_hm[1]) if len(target_hm) >= 2 else 0
                if (now_dt.hour * 60 + now_dt.minute) >= (th * 60 + tm):
                    create_backup_snapshot(None, label="auto")
            except Exception:
                pass

    t = threading.Thread(target=_loop, daemon=True)
    t.start()


def merge_records(incoming_records, since_ms, device_name="Unknown", client_ip=""):
    """
    Bidirectional Last-Write-Wins (LWW) per-record merge.
    Each atomic entity (single prayer, sunnah, deed log, habit log, task, reflection)
    has its own id and updatedAt millisecond timestamp.
    """
    server_ts = now_ms()
    accepted = 0
    with DB_LOCK:
        conn = sqlite3.connect(str(DB_PATH))
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()

        for rec in incoming_records:
            rec_id = rec.get("id")
            rec_type = rec.get("type", "misc")
            rec_data = rec.get("data", {})
            rec_updated = int(rec.get("updatedAt", 0))
            rec_deleted = 1 if rec.get("deleted") else 0
            if not rec_id:
                continue

            row = cur.execute(
                "SELECT updated_at FROM records WHERE id = ?", (rec_id,)
            ).fetchone()

            if row is None or rec_updated > row["updated_at"]:
                cur.execute(
                    """
                    INSERT INTO records (id, type, data, updated_at, deleted)
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                        type = excluded.type,
                        data = excluded.data,
                        updated_at = excluded.updated_at,
                        deleted = excluded.deleted
                    """,
                    (
                        rec_id,
                        rec_type,
                        json.dumps(rec_data, ensure_ascii=False),
                        rec_updated,
                        rec_deleted,
                    ),
                )
                accepted += 1

        # Collect records newer than client's last sync cursor
        if since_ms and int(since_ms) > 0:
            rows = cur.execute(
                "SELECT id, type, data, updated_at, deleted FROM records WHERE updated_at > ? ORDER BY updated_at ASC",
                (int(since_ms),),
            ).fetchall()
        else:
            rows = cur.execute(
                "SELECT id, type, data, updated_at, deleted FROM records ORDER BY updated_at ASC"
            ).fetchall()

        outgoing = []
        for r in rows:
            try:
                parsed = json.loads(r["data"])
            except Exception:
                parsed = {}
            outgoing.append(
                {
                    "id": r["id"],
                    "type": r["type"],
                    "data": parsed,
                    "updatedAt": r["updated_at"],
                    "deleted": bool(r["deleted"]),
                }
            )

        if device_name and device_name != "PC-Local":
            cur.execute(
                "INSERT INTO sync_log (device_name, client_ip, received_count, sent_count, synced_at) VALUES (?, ?, ?, ?, ?)",
                (device_name, client_ip, accepted, len(outgoing), server_ts),
            )
            cur.execute(
                "DELETE FROM sync_log WHERE id NOT IN (SELECT id FROM sync_log ORDER BY id DESC LIMIT 20)"
            )

        conn.commit()
        conn.close()

    return {
        "ok": True,
        "serverTime": server_ts,
        "accepted": accepted,
        "records": outgoing,
    }


def get_db_summary():
    with DB_LOCK:
        conn = sqlite3.connect(str(DB_PATH))
        conn.row_factory = sqlite3.Row
        total = conn.execute(
            "SELECT COUNT(*) AS c FROM records WHERE deleted = 0"
        ).fetchone()["c"]
        logs = [
            dict(r)
            for r in conn.execute(
                "SELECT device_name, client_ip, received_count, sent_count, synced_at FROM sync_log ORDER BY id DESC LIMIT 8"
            ).fetchall()
        ]
        conn.close()
    return {"recordCount": total, "recentSyncs": logs}


def fetch_acju_live_hijri():
    """
    On-demand fetch of ACJU Sri Lanka homepage official Hijri offset (data-offset).
    Completely optional; app works 100% offline without this.
    """
    url = "https://www.acju.lk/"
    req = urllib.request.Request(
        url, headers={"User-Agent": "MizanApp/1.0 (Personal Prayer Tracker)"}
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode("utf-8", "ignore")
    m = re.search(
        r'id=["\']js-islamic-date-display["\'][^>]*data-offset=["\']([^"\']*)["\']',
        html,
    )
    offset = None
    if m:
        try:
            offset = int(m.group(1))
        except ValueError:
            offset = -1
    m_rep = re.search(
        r'id=["\']js-islamic-date-display["\'][^>]*data-replacement=["\']([^"\']*)["\']',
        html,
    )
    replacement = m_rep.group(1) if m_rep else ""
    return {
        "ok": offset is not None,
        "offset": offset if offset is not None else -1,
        "replacement": replacement,
        "checkedAt": now_ms(),
        "source": "https://www.acju.lk/",
    }


class MizanHandler(http.server.SimpleHTTPRequestHandler):
    server_config = {}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_DIR), **kwargs)

    def log_message(self, format, *args):
        # Quiet clean logging
        pass

    def end_headers(self):
        # No Access-Control-Allow-Origin: other websites must never be able to read
        # Mizan API responses. (Android syncs through native HTTP, not browser CORS.)
        if self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def _is_loopback_ip(self):
        ip = self.client_address[0]
        return ip in ("127.0.0.1", "::1", "localhost") or ip.startswith("::ffff:127.")

    def _is_localhost(self):
        """Trusted local request = loopback IP *and* sent by the Mizan page itself.

        A loopback IP alone is not enough: any website open in a browser on this PC
        can send requests to 127.0.0.1. Browsers attach Origin / Sec-Fetch-Site to
        those, so cross-site requests are rejected here. The Host check blocks
        DNS-rebinding tricks.
        """
        if not self._is_loopback_ip():
            return False
        port = self.server_config.get("port", 8765)
        own = {f"127.0.0.1:{port}", f"localhost:{port}", f"[::1]:{port}"}
        host = (self.headers.get("Host") or "").strip().lower()
        if host and host not in own:
            return False
        origin = (self.headers.get("Origin") or "").strip().lower()
        if origin and origin not in {f"http://{h}" for h in own}:
            return False
        site = (self.headers.get("Sec-Fetch-Site") or "").strip().lower()
        if site and site not in ("same-origin", "none"):
            return False
        return True

    # Brute-force protection for the 6-digit pair PIN: 5 wrong tries -> 15 min lockout per IP.
    _fail_lock = threading.Lock()
    _failures = {}
    MAX_PIN_FAILURES = 5
    LOCKOUT_SECONDS = 15 * 60

    def _client_key(self):
        return self.client_address[0]

    def _locked_out(self):
        with MizanHandler._fail_lock:
            rec = MizanHandler._failures.get(self._client_key())
            if not rec:
                return False
            if rec.get("until", 0) > time.time():
                return True
            if rec.get("until"):
                MizanHandler._failures.pop(self._client_key(), None)
            return False

    def _register_failure(self):
        with MizanHandler._fail_lock:
            rec = MizanHandler._failures.setdefault(self._client_key(), {"count": 0, "until": 0})
            rec["count"] += 1
            if rec["count"] >= self.MAX_PIN_FAILURES:
                rec["until"] = time.time() + self.LOCKOUT_SECONDS
                rec["count"] = 0

    def _register_success(self):
        with MizanHandler._fail_lock:
            MizanHandler._failures.pop(self._client_key(), None)

    def _authorized(self):
        if self._is_localhost():
            return True
        if self._locked_out():
            self._lockout_hit = True
            return False
        token = self.headers.get("X-Mizan-Token", "").strip().replace("-", "").replace(" ", "")
        expected = str(self.server_config.get("token", "")).strip()
        ok = bool(expected) and bool(token) and secrets.compare_digest(token, expected)
        if ok:
            self._register_success()
        else:
            self._register_failure()
        return ok

    def _deny(self, msg="Invalid pair code"):
        if getattr(self, "_lockout_hit", False):
            self._send_json(429, {"ok": False, "error": "Too many wrong PIN attempts. Try again in 15 minutes."})
        else:
            self._send_json(401, {"ok": False, "error": msg})

    def _send_json(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length > 20 * 1024 * 1024:
            raise ValueError("Payload too large")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/ping":
            self._send_json(
                200,
                {
                    "ok": True,
                    "app": "Mizan",
                    "version": "1.1.0",
                    "serverId": self.server_config.get("serverId"),
                    "serverTime": now_ms(),
                    "authRequired": not self._is_localhost(),
                },
            )
            return

        if path == "/api/info":
            if not self._authorized():
                self._deny("Invalid pair code")
                return
            lan_ips = get_lan_ips()
            port = self.server_config.get("port", 8765)
            primary_ip = lan_ips[0] if lan_ips else "127.0.0.1"
            summary = get_db_summary()
            info = {
                "ok": True,
                "serverId": self.server_config.get("serverId"),
                "hostname": socket.gethostname(),
                "port": port,
                "lanIps": lan_ips,
                "primaryUrl": f"http://{primary_ip}:{port}",
                "isLocalhost": self._is_localhost(),
                "recordCount": summary["recordCount"],
                "recentSyncs": summary["recentSyncs"],
                "dbPath": str(DB_PATH),
            }
            if self._is_localhost():
                info["pairCode"] = self.server_config.get("token")
                info["pairString"] = f"mizan://{primary_ip}:{port}/{self.server_config.get('token')}"
            self._send_json(200, info)
            return

        if path == "/api/acju-hilal":
            if not self._authorized():
                self._deny("Unauthorized")
                return
            try:
                res = fetch_acju_live_hijri()
                self._send_json(200, res)
            except Exception as e:
                self._send_json(502, {"ok": False, "error": str(e)})
            return

        if path == "/api/backups/status":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            self._send_json(
                200,
                {
                    "ok": True,
                    "config": load_backup_config(),
                    "detectedClouds": detect_cloud_folders(),
                    "localDir": str(SNAPSHOT_DIR),
                    "backups": list_backup_snapshots(),
                },
            )
            return

        if path == "/api/export":
            if not self._authorized():
                self._deny("Unauthorized")
                return
            res = merge_records([], 0, device_name="PC-Local", client_ip=self.client_address[0])
            self._send_json(
                200,
                {
                    "app": "Mizan",
                    "exportedAt": now_ms(),
                    "records": res["records"],
                },
            )
            return

        if path == "/" or path == "":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/backups/config":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            body = self._read_json()
            cfg = save_backup_config(body)
            self._send_json(200, {"ok": True, "config": cfg})
            return

        if path == "/api/backups/pick-folder":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            res = pick_folder_native()
            self._send_json(200, res)
            return

        if path == "/api/backups/run":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            body = self._read_json()
            res = create_backup_snapshot(body.get("records"), label=body.get("label", "manual"))
            res["backups"] = list_backup_snapshots()
            self._send_json(200, res)
            return

        if path == "/api/backups/restore":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            body = self._read_json()
            res = read_backup_snapshot(body.get("filename"))
            if res.get("ok") and isinstance(res.get("records"), list):
                # Also persist restored records into SQLite with fresh timestamps
                now_ts = now_ms()
                stamped = []
                for idx, r in enumerate(res["records"]):
                    if isinstance(r, dict) and r.get("id"):
                        rc = dict(r)
                        rc["updatedAt"] = now_ts + idx
                        stamped.append(rc)
                merge_records(stamped, 0, device_name="PC-Restore", client_ip=self.client_address[0])
            self._send_json(200 if res.get("ok") else 404, res)
            return

        if path == "/api/backups/prune":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            body = self._read_json()
            days = int(body.get("keepDays", 7))
            res = prune_old_backups(days)
            res["backups"] = list_backup_snapshots()
            self._send_json(200, res)
            return

        if path == "/api/backups/delete":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            body = self._read_json()
            res = delete_backup_snapshot(body.get("filename"))
            res["backups"] = list_backup_snapshots()
            self._send_json(200, res)
            return

        if path == "/api/factory-reset":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            try:
                body = self._read_json()
                if body.get("safetyBackup", True):
                    try:
                        create_backup_snapshot(None, label="pre-reset")
                    except Exception:
                        pass
                with DB_LOCK:
                    conn = sqlite3.connect(str(DB_PATH))
                    conn.execute("DELETE FROM records")
                    conn.execute("DELETE FROM sync_log")
                    conn.commit()
                    conn.close()
                self._send_json(200, {"ok": True})
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
            return

        if path == "/api/sync":
            if not self._authorized():
                self._deny("Invalid pair code")
                return
            try:
                body = self._read_json()
                records = body.get("records", [])
                since = body.get("since", 0)
                device = body.get("deviceName") or self.headers.get("X-Mizan-Device") or "Unknown"
                res = merge_records(records, since, device_name=device, client_ip=self.client_address[0])
                self._send_json(200, res)
            except Exception as e:
                self._send_json(400, {"ok": False, "error": str(e)})
            return

        if path == "/api/regenerate-pin":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            self.server_config["token"] = f"{secrets.randbelow(900000) + 100000}"
            CONFIG_PATH.write_text(json.dumps(self.server_config, indent=2), encoding="utf-8")
            self._send_json(200, {"ok": True, "pairCode": self.server_config["token"]})
            return

        if path == "/api/notify":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            try:
                body = self._read_json()
                title = body.get("title", "Mīzān") if isinstance(body, dict) else "Mīzān"
                msg = body.get("body", "") if isinstance(body, dict) else ""
                subtitle = body.get("subtitle", "") if isinstance(body, dict) else ""
                res = send_native_notification(title, msg, subtitle)
                self._send_json(200, res)
            except Exception as e:
                self._send_json(400, {"ok": False, "platform": sys.platform, "error": str(e)})
            return

        if path == "/api/shutdown":
            if not self._is_localhost():
                self._send_json(403, {"ok": False, "error": "Localhost only"})
                return
            self._send_json(200, {"ok": True, "message": "Shutting down"})
            threading.Thread(target=self.server.shutdown, daemon=True).start()
            return

        self._send_json(404, {"ok": False, "error": "Not found"})


class ReusableThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    global DATA_DIR, BACKUP_DIR, SNAPSHOT_DIR, BACKUP_CFG_PATH, DB_PATH, CONFIG_PATH, PID_PATH
    parser = argparse.ArgumentParser(description="Mizan Local PC Server")
    parser.add_argument("--port", type=int, default=None, help="Port to bind (default 8765)")
    parser.add_argument("--host", default="0.0.0.0", help="Host interface (default 0.0.0.0)")
    parser.add_argument("--data-dir", default=None, help="Optional isolated data directory")
    args = parser.parse_args()

    if args.data_dir:
        DATA_DIR = Path(args.data_dir).resolve()
        BACKUP_DIR = DATA_DIR / "backups"
        SNAPSHOT_DIR = BACKUP_DIR / "snapshots"
        BACKUP_CFG_PATH = DATA_DIR / "backup_config.json"
        DB_PATH = DATA_DIR / "mizan.db"
        CONFIG_PATH = DATA_DIR / "server_config.json"
        PID_PATH = DATA_DIR / "server.pid"

    cfg = load_or_create_config(args.port)
    init_db()
    start_backup_scheduler()
    port = cfg["port"]

    MizanHandler.server_config = cfg
    httpd = ReusableThreadingHTTPServer((args.host, port), MizanHandler)

    PID_PATH.write_text(str(os.getpid()), encoding="utf-8")
    lan_ips = get_lan_ips()
    print(f"Mizan Server running on http://127.0.0.1:{port}")
    for ip in lan_ips:
        print(f"  Wi-Fi Sync URL: http://{ip}:{port}  (Pair PIN: {cfg['token']})")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()
        PID_PATH.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
