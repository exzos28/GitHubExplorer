#!/usr/bin/env bash
# Records a Perfetto trace of the app on a connected emulator/device and pulls it locally.
#
# Usage:
#   scripts/perf-trace.sh [--duration 20] [--out trace.perfetto-trace] [--process com.githubexplorer.app]
#   scripts/perf-trace.sh --cold-start [--out trace_coldstart.perfetto-trace]
#
# Default mode: starts recording, then you have `--duration` seconds to interact with the
# already-running app (e.g. scroll search results) before it stops.
#
# --cold-start: force-stops the app, starts recording, then launches it — captures the full
# launch sequence (Zygote fork -> first frame -> JS init). No interaction needed.
set -euo pipefail

DURATION=20
OUT="trace.perfetto-trace"
PROCESS="com.githubexplorer.app"
COLD_START=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --duration) DURATION="$2"; shift 2 ;;
    --out) OUT="$2"; shift 2 ;;
    --process) PROCESS="$2"; shift 2 ;;
    --cold-start) COLD_START=true; shift ;;
    *) echo "Unknown arg: $1" >&2; exit 1 ;;
  esac
done

REMOTE_PATH="/data/misc/perfetto-traces/$(basename "$OUT")"
DURATION_MS=$((DURATION * 1000))

CONFIG=$(cat <<EOF
buffers { size_kb: 65536 }
data_sources { config { name: "linux.ftrace" ftrace_config { atrace_categories: "gfx" atrace_categories: "view" atrace_categories: "am" atrace_categories: "wm" atrace_apps: "$PROCESS" } } }
data_sources { config { name: "linux.process_stats" process_stats_config { proc_stats_poll_ms: 500 } } }
duration_ms: $DURATION_MS
EOF
)

if [[ "$COLD_START" == true ]]; then
  echo "Force-stopping $PROCESS for a clean cold start..."
  adb shell am force-stop "$PROCESS"

  echo "Recording (${DURATION}s) — launching $PROCESS now..."
  echo "$CONFIG" | adb shell perfetto -c - --txt -o "$REMOTE_PATH" &
  PERFETTO_PID=$!
  sleep 1 # let perfetto attach to `traced` before launch, or early events are missed
  adb shell am start -W "$PROCESS/.MainActivity"
  wait $PERFETTO_PID
else
  echo "Recording (${DURATION}s) — interact with the app now (e.g. scroll search results)..."
  echo "$CONFIG" | adb shell perfetto -c - --txt -o "$REMOTE_PATH" &
  PERFETTO_PID=$!
  wait $PERFETTO_PID
fi

adb pull "$REMOTE_PATH" "$OUT"
echo "Saved $OUT"
echo "Next: yarn perf:chart $OUT   (or open at https://ui.perfetto.dev)"
