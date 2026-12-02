#!/bin/sh
# Open the demo's entry page in the system browser (macOS or Linux).
cd "$(dirname "$0")" || exit 1

if [ "$(uname -s)" = "Darwin" ]; then
  open "./index.html"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "./index.html"
elif command -v open >/dev/null 2>&1; then
  open "./index.html"
else
  echo "Open ./index.html in a browser."
fi
