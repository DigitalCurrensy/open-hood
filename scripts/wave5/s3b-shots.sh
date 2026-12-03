#!/usr/bin/env bash
# Try loopback screenshots with the local Chrome for Testing binary.
# Does not deploy. Does not edit product source. Does not commit images
# outside this script's printout. Lane ownership does not include png files,
# so a successful capture stays on /tmp and the doc records NOT RUN for
# committed proof unless the founder later asks for image files.
set -euo pipefail

CHROME="${CHROME_PATH:-/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell}"
URL="${1:-http://127.0.0.1:34026/}"
OUT_DIR="${2:-/tmp/open-hood-wave5-s3b}"

if [[ "$URL" != http://127.0.0.1:* ]]; then
  echo "S3B_NOT_RUN reason=url_not_loopback"
  exit 0
fi

code="$(curl -s -o /dev/null -w '%{http_code}' "$URL" || true)"
if [[ "$code" != "200" ]]; then
  echo "S3B_NOT_RUN reason=no_200 code=${code}"
  exit 0
fi

if [[ ! -x "$CHROME" ]]; then
  echo "S3B_NOT_RUN reason=chrome_missing"
  exit 0
fi

mkdir -p "$OUT_DIR"
shot_ok=0
for width in 390 1280 1440; do
  dest="${OUT_DIR}/home-${width}.png"
  if "$CHROME" --no-sandbox --disable-dev-shm-usage --window-size="${width},900" --screenshot="$dest" "$URL" >/tmp/open-hood-wave5-s3b-chrome.log 2>&1; then
    if [[ -s "$dest" ]]; then
      echo "S3B_SHOT path=${dest} bytes=$(wc -c <"$dest" | tr -d ' ')"
      shot_ok=1
    fi
  fi
done

if [[ "$shot_ok" -eq 1 ]]; then
  echo "S3B_CAPTURED_NOT_COMMITTED reason=lane_file_list_has_no_png"
  exit 0
fi

echo "S3B_NOT_RUN reason=chrome_screenshot_failed"
exit 0
