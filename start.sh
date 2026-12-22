#!/usr/bin/env bash
# Start the Ko Ho? dev server in the background.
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

if ! node -e 'const [maj, min] = process.versions.node.split(".").map(Number); process.exit((maj === 22 && min >= 22) || (maj === 24 && min >= 15) || maj >= 26 ? 0 : 1)' 2>/dev/null; then
  echo "Node.js 22.22+, 24.15+ or 26+ is required (found $(node --version)). Install it from https://nodejs.org" >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install --no-audit --no-fund
fi

if [ -f "$PID_FILE" ]; then
  OLD_PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [ -n "${OLD_PID:-}" ] && kill -0 "$OLD_PID" 2>/dev/null; then
    OLD_CMD="$(ps -p "$OLD_PID" -o command= 2>/dev/null || true)"
    case "$OLD_CMD" in
      *node*vite*)
        echo "Ko Ho? is already running (pid $OLD_PID). Open http://127.0.0.1:$PORT"
        exit 0
        ;;
      *)
        echo "Ignoring stale .dev.pid - pid $OLD_PID is not the dev server."
        ;;
    esac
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
    echo "Ko Ho? is running at http://127.0.0.1:$PORT (pid $PID)"
    echo "Logs: $LOG_FILE  ·  Stop with ./stop.sh"
    exit 0
  fi
  sleep 0.25
done

echo "Timed out waiting for the dev server. Check $LOG_FILE" >&2
exit 1
