# Third-Party Notices

## ACJU Sri Lanka prayer timetables

`app/js/acju-data.js` contains official All Ceylon Jamiyyathul Ulama (ACJU) prayer
timetables sourced from the [`thani-sh/prayer-time-lk`](https://github.com/thani-sh/prayer-time-lk)
dataset, which is distributed under the MIT License. Its copyright and permission notice is
included at `licenses/prayer-time-lk-LICENSE`.

## Bundled fonts (optional font choices)

All fonts in `app/fonts/` are licensed under the SIL Open Font License 1.1 and were taken from
the official [google/fonts](https://github.com/google/fonts) repository. Each family's full
licence text (with its copyright line) is in `app/fonts/licenses/OFL-<family>.txt`.

- English: Inter, Outfit, Nunito, Atkinson Hyperlegible, Lora, Playfair Display, JetBrains Mono,
  Pixelify Sans, Silkscreen, VT323, Press Start 2P
- Arabic: Amiri, Scheherazade New, Noto Naskh Arabic, Lateef, Noto Kufi Arabic, Reem Kufi,
  Cairo, El Messiri, Aref Ruqaa

The fonts are loaded only when chosen in Settings, under their own family names ("Mz …"), and are
not modified.

## Microsoft WebView2 (Windows desktop shell only)

`pc/build_desktop.ps1` compiles against the
[Microsoft.Web.WebView2](https://www.nuget.org/packages/Microsoft.Web.WebView2) NuGet package.
Those DLLs are not included in this repository; developers download them, and they are covered
by Microsoft's own license terms.
