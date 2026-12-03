#!/usr/bin/env bash
# Serve the built Next app on loopback only. Does not edit Next config.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

PID_FILE="/tmp/open-hood-wave5-next.pid"
LOG_FILE="/tmp/open-hood-wave5-next.log"

if [[ "${WAVE5_HOST:-127.0.0.1}" != "127.0.0.1" ]]; then
  echo "REFUSE_HOST: serve binds 127.0.0.1 only, got ${WAVE5_HOST}" >&2
  exit 2
fi

stop_server() {
  if [[ -f "$PID_FILE" ]]; then
    local pid
    pid="$(cat "$PID_FILE")"
    if [[ -n "$pid" ]]; then
      kill "$pid" 2>/dev/null || true
      # Next start may spawn a child. Stop the process group if we started one.
      kill -- "-$pid" 2>/dev/null || true
    fi
    rm -f "$PID_FILE"
  fi
  echo "SERVE_STOPPED"
}

if [[ "${1:-}" == "stop" ]]; then
  stop_server
  exit 0
fi

PORT="${WAVE5_PORT:-34026}"
if [[ "${1:-}" =~ ^[0-9]+$ ]]; then
  PORT="$1"
fi

if [[ -f "$PID_FILE" ]]; then
  old="$(cat "$PID_FILE" || true)"
  if [[ -n "${old}" ]]; then
    kill "$old" 2>/dev/null || true
    kill -- "-${old}" 2>/dev/null || true
  fi
  rm -f "$PID_FILE"
fi

echo "npx next start -H 127.0.0.1 -p ${PORT}"
# setsid so stop can signal the group. Fall back if setsid is missing.
if command -v setsid >/dev/null 2>&1; then
  setsid npx next start -H 127.0.0.1 -p "${PORT}" >"$LOG_FILE" 2>&1 &
  echo $! >"$PID_FILE"
else
  npx next start -H 127.0.0.1 -p "${PORT}" >"$LOG_FILE" 2>&1 &
  echo $! >"$PID_FILE"
fi

code="000"
ok=0
for _try in $(seq 1 90); do
  code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/" || true)"
  if [[ "$code" == "200" ]]; then
    ok=1
    break
  fi
  sleep 1
done

if [[ "$ok" != "1" ]]; then
  echo "REFUSE_NON_200 code=${code}" >&2
  if [[ -f "$LOG_FILE" ]]; then
    tail -n 40 "$LOG_FILE" >&2 || true
  fi
  exit 1
fi

echo "SERVE_OK http://127.0.0.1:${PORT}/"
