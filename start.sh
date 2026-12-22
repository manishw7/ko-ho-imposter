#!/usr/bin/env bash
# Start the Imposter! dev server in the background.
# Works on macOS and Linux. Honors PORT (default 5173).
set -euo pipefail
cd "$(dirname "$0")"

PORT="${PORT:-5173}"
PID_FILE=".dev.pid"
LOG_DIR=".run"
LOG_FILE="$LOG_DIR/dev.log"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required (v20.19+). Install it from https://nodejs.org" >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install --no-audit --no-fund
fi

if [ -f "$PID_FILE" ]; then
  OLD_PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [ -n "${OLD_PID:-}" ] && kill -0 "$OLD_PID" 2>/dev/null; then
    echo "Imposter! is already running (pid $OLD_PID). Open http://127.0.0.1:$PORT"
    exit 0
  fi
  rm -f "$PID_FILE"
fi

mkdir -p "$LOG_DIR"
nohup ./node_modules/.bin/vite --host 127.0.0.1 --port "$PORT" --strictPort >"$LOG_FILE" 2>&1 &
PID=$!
echo "$PID" >"$PID_FILE"

for _ in $(seq 1 80); do
  if ! kill -0 "$PID" 2>/dev/null; then
    echo "The dev server exited. Last log lines:" >&2
    tail -20 "$LOG_FILE" >&2 || true
    rm -f "$PID_FILE"
    exit 1
  fi
  if curl -fsS "http://127.0.0.1:$PORT" >/dev/null 2>&1; then
    echo "Imposter! is running at http://127.0.0.1:$PORT (pid $PID)"
    echo "Logs: $LOG_FILE  ·  Stop with ./stop.sh"
    exit 0
  fi
  sleep 0.25
done

echo "Timed out waiting for the dev server. Check $LOG_FILE" >&2
exit 1
