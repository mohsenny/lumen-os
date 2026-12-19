#!/bin/sh
# usage (from repo root): screens/render.sh screens/01-resume.html ...
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for f in "$@"; do
  n=$(basename "$f" .html)
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1.5 --window-size=1920,1080 --virtual-time-budget=2000 --screenshot="screens/shots/$n.png" "file://$PWD/$f" >/dev/null 2>&1
done
