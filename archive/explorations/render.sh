#!/bin/sh
# usage: ./render.sh mockups/01-home.html
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for f in "$@"; do
  n=$(basename "$f" .html)
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=1600,1000 --screenshot="shots/$n.png" "file://$PWD/$f" >/dev/null 2>&1
done
