#!/bin/sh
# Installs Aloft: fetches the newest version, puts it in Applications and opens it.
#
#   curl -fsSL https://beqa200.github.io/aloft/install.sh | sh
#
# Running it again brings Aloft up to date. It asks for no password and changes nothing
# but Aloft.app. To remove Aloft: quit it, then move it from Applications to the Bin.
set -eu

REPO="beqa200/aloft"
ID="com.bekamaisuradze.aloft"
ZIP="https://github.com/$REPO/releases/latest/download/Aloft.zip"

say() { printf '%s\n' "$*"; }
stop() { printf '%s\n' "$*" >&2; exit 1; }

[ "$(uname -s)" = "Darwin" ] || stop "Aloft is for the Mac."
[ "$(sysctl -n hw.optional.arm64 2>/dev/null || echo 0)" = "1" ] \
  || stop "This version of Aloft is for Macs with an Apple chip (M1 or later)."
HAS="$(sw_vers -productVersion)"
[ "${HAS%%.*}" -ge 13 ] || stop "Aloft needs macOS 13 or later. This Mac has $HAS."

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

say "Fetching Aloft."
curl -fL --progress-bar -o "$WORK/Aloft.zip" "$ZIP" \
  || stop "The download did not arrive. Check the connection and try again."
ditto -x -k "$WORK/Aloft.zip" "$WORK/out" 2>/dev/null \
  || stop "The download arrived damaged. Try again."

# Only what is really Aloft, and whole, is put in place.
NEW="$WORK/out/Aloft.app"
[ -d "$NEW" ] || stop "The download is not Aloft. Nothing was installed."
GOT="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$NEW/Contents/Info.plist" 2>/dev/null || true)"
[ "$GOT" = "$ID" ] || stop "The download is not Aloft. Nothing was installed."
codesign --verify --strict "$NEW" 2>/dev/null \
  || stop "The download arrived damaged. Nothing was installed. Try again."
VERSION="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$NEW/Contents/Info.plist" 2>/dev/null || true)"

# Applications, or your own Applications folder on a Mac where the shared one is locked.
PLACE="/Applications"
if [ ! -w "$PLACE" ]; then
  PLACE="$HOME/Applications"
  mkdir -p "$PLACE"
fi

if pgrep -x Aloft >/dev/null 2>&1; then
  say "Closing the copy that is open."
  pkill -x Aloft 2>/dev/null || true
  sleep 1
fi
rm -rf "$PLACE/Aloft.app"
ditto "$NEW" "$PLACE/Aloft.app"
open "$PLACE/Aloft.app"

say "Aloft $VERSION is in $PLACE and open. Look at the top of your screen."
