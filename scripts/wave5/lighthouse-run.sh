#!/usr/bin/env bash
# Remeasure a loopback URL. Refuse anything that is not HTTP 200.
# Does not edit product source. Does not add a dependency to package.json.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

URL="${1:-}"
if [[ "$URL" != http://127.0.0.1:* ]]; then
  echo "REFUSE_HOST: URL must start with http://127.0.0.1:" >&2
  exit 2
fi

code="$(curl -s -o /dev/null -w '%{http_code}' "$URL" || true)"
if [[ "$code" != "200" ]]; then
  echo "REFUSE_NON_200 code=${code}" >&2
  exit 3
fi

CHROME="${CHROME_PATH:-/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell}"
export CHROME_PATH="$CHROME"
if [[ ! -x "$CHROME" ]]; then
  echo "CHROME_MISSING path=${CHROME}" >&2
  exit 4
fi

echo "Chrome for Testing license: BSD-3-Clause"
"$CHROME" --version
echo "Lighthouse license: Apache-2.0"
npx --yes lighthouse@13.7.0 --version

OUT="${WAVE5_OUT:-$ROOT/docs/wave5/lighthouse}"
mkdir -p "$OUT"
FLAGS="${LH_CHROME_FLAGS:---no-sandbox --disable-dev-shm-usage}"

run_one() {
  local label="$1"
  local dest="$2"
  shift 2
  echo "LIGHTHOUSE_START ${label}"
  npx --yes lighthouse@13.7.0 "$URL" \
    --only-categories=performance,accessibility,best-practices,seo \
    --output=json \
    --output-path="$dest" \
    --chrome-flags="$FLAGS" \
    --quiet \
    "$@"
  echo "LIGHTHOUSE_WROTE ${dest}"
}

run_one mobile "$OUT/raw-mobile.json" --form-factor=mobile --screenEmulation.mobile=true
run_one desktop "$OUT/raw-desktop.json" --preset=desktop

SHA="$(git rev-parse HEAD)"
FONT="${FONT_RESOLVE_ERROR:-false}"
node "$ROOT/scripts/wave5/lighthouse-parse.mjs" \
  --mobile "$OUT/raw-mobile.json" \
  --desktop "$OUT/raw-desktop.json" \
  --out "$OUT" \
  --sha "$SHA" \
  --chrome "$CHROME" \
  --url "$URL" \
  --font-resolve-error "$FONT"

# Drop raw traces if they are too large to review. Parsed JSON stays.
for raw in "$OUT/raw-mobile.json" "$OUT/raw-desktop.json"; do
  if [[ -f "$raw" ]]; then
    bytes="$(wc -c <"$raw" | tr -d ' ')"
    if [[ "$bytes" -gt 2000000 ]]; then
      echo "RAW_OMITTED ${raw} bytes=${bytes}"
      rm -f "$raw"
    fi
  fi
done
