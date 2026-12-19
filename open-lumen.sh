#!/bin/sh
# Starts the Lumen prototype and opens it full screen with no browser chrome.
cd "$(dirname "$0")/prototype"
curl -s -o /dev/null http://127.0.0.1:5300/ || (npm run dev > /tmp/lumen-dev.log 2>&1 &)
sleep 3
open -na "Google Chrome" --args --kiosk --user-data-dir=/tmp/lumen-chrome "http://127.0.0.1:5300/$1"
