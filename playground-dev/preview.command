#!/bin/bash
# Double-click to preview the private playground in your browser.
# Close this Terminal window (or press Control-C) to stop the preview.
cd "$(dirname "$0")/.." || exit 1
PORT=8000
while lsof -i :$PORT >/dev/null 2>&1; do PORT=$((PORT+1)); done
URL="http://localhost:$PORT/playground-dev/"
echo "Previewing the playground at $URL"
echo "Leave this window open while you review. Press Control-C to stop."
( sleep 1; open "$URL" ) &
python3 -m http.server $PORT --bind 127.0.0.1
