#!/usr/bin/env bash
# Stop the Imposter! dev server started by ./start.sh.
# Only kills the process recorded in .dev.pid, and only if it looks like vite.
set -euo pipefail
cd "$(dirname "$0")"

PID_FILE=".dev.pid"

if [ ! -f "$PID_FILE" ]; then
  echo "Imposter! is not running (no $PID_FILE)."
  exit 0
fi

PID="$(cat "$PID_FILE" 2>/dev/null || true)"
if [ -z "${PID:-}" ]; then
  rm -f "$PID_FILE"
  echo "No pid recorded; cleaned up."
  exit 0
fi

if ! kill -0 "$PID" 2>/dev/null; then
  echo "Process $PID is not running; cleaned up."
  rm -f "$PID_FILE"
  exit 0
fi

CMD="$(ps -p "$PID" -o command= || true)"
case "$CMD" in
  *node*vite*)
    kill "$PID" 2>/dev/null || true
    for _ in $(seq 1 40); do
      if ! kill -0 "$PID" 2>/dev/null; then break; fi
      sleep 0.1
    done
    if kill -0 "$PID" 2>/dev/null; then
      echo "Process $PID did not stop; leaving it alone." >&2
      exit 1
    fi
    rm -f "$PID_FILE"
    echo "Imposter! stopped."
    ;;
  *)
    echo "Refusing to kill pid $PID - it doesn't look like the Imposter dev server." >&2
    echo "Command: $CMD" >&2
    exit 1
    ;;
esac
