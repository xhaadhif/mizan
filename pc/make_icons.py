#!/usr/bin/env python3
"""
Pure Python PNG & Windows ICO generator for the revamped Mizan (Balance Scale x Rub al-Hizb) crest.
Zero external dependencies (uses only math, struct, zlib).
"""
import math
import struct
import zlib
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent


def clamp(v, lo=0.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v


def sdf_rounded_box(x, y, bx, by, r):
    dx = abs(x) - bx + r
    dy = abs(y) - by + r
    return math.hypot(max(dx, 0.0), max(dy, 0.0)) + min(max(dx, dy), 0.0) - r


def sdf_segment(px, py, ax, ay, bx, by):
    pax, pay = px - ax, py - ay
    bax, bay = bx - ax, by - ay
    denom = bax * bax + bay * bay
    h = clamp((pax * bax + pay * bay) / denom, 0.0, 1.0) if denom > 0 else 0.0
    return math.hypot(pax - bax * h, pay - bay * h)


def blend(bg, fg, alpha):
    a = clamp(alpha)
    return (
        bg[0] * (1.0 - a) + fg[0] * a,
        bg[1] * (1.0 - a) + fg[1] * a,
        bg[2] * (1.0 - a) + fg[2] * a,
        255.0,
    )


def render_icon_rgba(size, rounded_bg=True):
    # Obsidian velvet gradient + Illuminated Crimson Rub al-Hizb + Warm Gold Mizan Scale
    bg_dark = (9.0, 8.0, 12.0)
    bg_glow = (52.0, 16.0, 28.0)
    border_col = (196.0, 40.0, 72.0)
    star_col = (212.0, 48.0, 82.0)
    gold_col = (242.0, 212.0, 152.0)
    gold_pan = (214.0, 168.0, 92.0)

    px = bytearray(size * size * 4)
    inv = 2.0 / size
    aa = inv * 1.2
    cos45 = math.sqrt(0.5)

    for j in range(size):
        ny = (j + 0.5) * inv - 1.0
        for i in range(size):
            nx = (i + 0.5) * inv - 1.0

            if rounded_bg:
                d_bg = sdf_rounded_box(nx, ny, 0.96, 0.96, 0.25)
                bg_alpha = clamp(0.5 - d_bg / aa)
            else:
                bg_alpha = 1.0

            if bg_alpha <= 0.001:
                idx = (j * size + i) * 4
                px[idx:idx + 4] = bytes((0, 0, 0, 0))
                continue

            # Subtle radial velvet illumination near top center
            g_dist = math.hypot(nx, ny + 0.45)
            g_t = clamp(1.0 - g_dist / 1.35)
            col = blend((bg_dark[0], bg_dark[1], bg_dark[2], 255.0), bg_glow, g_t * g_t * 0.85)

            # Outer subtle crimson bezel
            if rounded_bg:
                d_ring = abs(sdf_rounded_box(nx, ny, 0.89, 0.89, 0.21)) - 0.017
                col = blend(col, border_col, clamp(0.5 - d_ring / aa) * 0.55)

            # Illuminated 8-point Rub al-Hizb frame
            d_sq1 = abs(sdf_rounded_box(nx, ny, 0.52, 0.52, 0.08)) - 0.025
            rx = (nx + ny) * cos45
            ry = (-nx + ny) * cos45
            d_sq2 = abs(sdf_rounded_box(rx, ry, 0.52, 0.52, 0.08)) - 0.025
            star_a = clamp(0.5 - min(d_sq1, d_sq2) / aa) * 0.88
            col = blend(col, star_col, star_a)

            # Mizan Balance Scale centerpiece (gold)
            w = 0.032
            d_pillar = sdf_segment(nx, ny, 0.0, -0.34, 0.0, 0.36) - w
            d_base = sdf_segment(nx, ny, -0.22, 0.36, 0.22, 0.36) - w
            d_beam = sdf_segment(nx, ny, -0.36, -0.14, 0.36, -0.14) - w

            # Left pan cords & bowl
            d_lc1 = sdf_segment(nx, ny, -0.36, -0.14, -0.48, 0.14) - 0.020
            d_lc2 = sdf_segment(nx, ny, -0.36, -0.14, -0.24, 0.14) - 0.020
            d_lbowl = math.hypot(nx + 0.36, ny - 0.14) - 0.135
            lbowl_a = clamp(0.5 - d_lbowl / aa) if ny >= 0.135 else 0.0

            # Right pan cords & bowl
            d_rc1 = sdf_segment(nx, ny, 0.36, -0.14, 0.24, 0.14) - 0.020
            d_rc2 = sdf_segment(nx, ny, 0.36, -0.14, 0.48, 0.14) - 0.020
            d_rbowl = math.hypot(nx - 0.36, ny - 0.14) - 0.135
            rbowl_a = clamp(0.5 - d_rbowl / aa) if ny >= 0.135 else 0.0

            col = blend(col, gold_pan, max(lbowl_a, rbowl_a) * 0.92)

            d_scale = min(d_pillar, d_base, d_beam, d_lc1, d_lc2, d_rc1, d_rc2)
            col = blend(col, gold_col, clamp(0.5 - d_scale / aa))

            # Center pivot jewel & top crescent star
            d_piv = math.hypot(nx, ny + 0.14) - 0.055
            col = blend(col, gold_col, clamp(0.5 - d_piv / aa))

            d_moon_out = math.hypot(nx, ny + 0.48) - 0.095
            d_moon_cut = math.hypot(nx - 0.048, ny + 0.495) - 0.082
            d_crescent = max(d_moon_out, -d_moon_cut)
            col = blend(col, gold_col, clamp(0.5 - d_crescent / aa))

            idx = (j * size + i) * 4
            px[idx] = int(round(clamp(col[0], 0, 255)))
            px[idx + 1] = int(round(clamp(col[1], 0, 255)))
            px[idx + 2] = int(round(clamp(col[2], 0, 255)))
            px[idx + 3] = int(round(clamp(bg_alpha * 255.0, 0, 255)))
    return bytes(px)


def encode_png(size, rgba):
    def chunk(tag, data):
        return struct.pack("!I", len(data)) + tag + data + struct.pack("!I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw = bytearray()
    stride = size * 4
    for y in range(size):
        raw.append(0)
        raw.extend(rgba[y * stride:(y + 1) * stride])

    ihdr = struct.pack("!IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )


def write_ico(path, sizes=(16, 32, 48, 64, 128, 256)):
    pngs = [(s, encode_png(s, render_icon_rgba(s, rounded_bg=True))) for s in sizes]
    header = struct.pack("<HHH", 0, 1, len(pngs))
    offset = 6 + 16 * len(pngs)
    entries = bytearray()
    blobs = bytearray()
    for s, data in pngs:
        w = 0 if s >= 256 else s
        h = 0 if s >= 256 else s
        entries.extend(struct.pack("<BBBBHHII", w, h, 0, 0, 1, 32, len(data), offset))
        blobs.extend(data)
        offset += len(data)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(header + bytes(entries) + bytes(blobs))


def main():
    ico_path = BASE / "pc" / "mizan.ico"
    write_ico(ico_path)
    print(f"Wrote {ico_path}")

    mipmaps = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, sz in mipmaps.items():
        p = BASE / "android" / "res" / folder / "ic_launcher.png"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(encode_png(sz, render_icon_rgba(sz, rounded_bg=True)))
        print(f"Wrote {p} ({sz}x{sz})")


if __name__ == "__main__":
    main()
