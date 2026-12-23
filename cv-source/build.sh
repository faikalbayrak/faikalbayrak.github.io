#!/usr/bin/env bash
# Rebuilds pdf/Faik-Albayrak-CV-Final.pdf from cv-source/cv.html with headless Chrome.
# Usage (Git Bash, from anywhere):  bash cv-source/build.sh
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../pdf/Faik-Albayrak-CV-Final.pdf"

CHROME="${CHROME:-}"
if [ -z "$CHROME" ]; then
    for c in "/c/Program Files/Google/Chrome/Application/chrome.exe" \
             "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" \
             "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
             "$(command -v google-chrome 2>/dev/null || true)"; do
        if [ -n "$c" ] && [ -x "$c" ]; then CHROME="$c"; break; fi
    done
fi
if [ -z "$CHROME" ]; then
    echo "Chrome not found; set CHROME=/path/to/chrome" >&2
    exit 1
fi

# Chrome on Windows needs native paths.
to_native() { if command -v cygpath >/dev/null 2>&1; then cygpath -w "$1"; else echo "$1"; fi; }
to_url()    { if command -v cygpath >/dev/null 2>&1; then echo "file:///$(cygpath -m "$1")"; else echo "file://$1"; fi; }

PROFILE="$(mktemp -d)"
trap 'rm -rf "$PROFILE"' EXIT

"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
    --user-data-dir="$(to_native "$PROFILE")" \
    --print-to-pdf="$(to_native "$OUT")" \
    "$(to_url "$HERE/cv.html")" 2>/dev/null

echo "Wrote $OUT"
