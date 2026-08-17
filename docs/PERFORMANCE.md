# Performance

- **Cold-start / TTI** — `@shopify/react-native-performance` (`src/shared/lib/performance.ts`). Logs `[perf] Search interactive in …ms` on every dev-build launch.
- **Component render performance** — [Reassure](https://github.com/callstack/reassure) via `*.perf-test.tsx` files.

## Reassure

```bash
yarn perf
```

Runs `*.perf-test.tsx` files (e.g. `src/screens/Search/RepoListItem.perf-test.tsx`), measuring render duration/count. Excluded from `yarn test`.

To diff against `main`: `yarn perf --baseline` on `main`, then `yarn perf` on your branch.

## Perfetto (on-device FPS / memory)

```bash
adb shell perfetto -c - --txt -o /data/misc/perfetto-traces/trace.perfetto-trace <<'EOF'
buffers { size_kb: 65536 }
data_sources { config { name: "linux.ftrace" ftrace_config { atrace_categories: "gfx" atrace_categories: "view" atrace_apps: "com.githubexplorer.app" } } }
data_sources { config { name: "linux.process_stats" process_stats_config { proc_stats_poll_ms: 1000 } } }
duration_ms: 20000
EOF
adb pull /data/misc/perfetto-traces/trace.perfetto-trace .
```

Interact with the app (e.g. scroll search results) during the 20s window. Then either:

- open the file at [ui.perfetto.dev](https://ui.perfetto.dev) — frame slices and `mem.rss` counters are under the `com.githubexplorer.app` process track, or
- query it headlessly with `pip install perfetto` and `TraceProcessor(trace=...)`, e.g.:

```python
tp.query("select ts, value from counter join process_counter_track on counter.track_id = process_counter_track.id join process using(upid) where process.name = 'com.githubexplorer.app' and process_counter_track.name = 'mem.rss' order by ts")
```

Frame slice name varies by Android/emulator version — check with `group by slice.name` first (`Choreographer#doFrame`, or `Choreographer#scheduleVsyncLocked` as a fallback proxy).

> Debug dev-client builds run noticeably heavier (RSS, JS boot time) than release builds — trace a `gradlew assembleRelease` install for trustworthy numbers.

### Cold-start trace

To trace the app from process launch (Zygote fork → first frame → JS init), the recording has to start *before* the app does — force-stop first, start the trace in the background, then launch:

```bash
adb shell am force-stop com.githubexplorer.app

cat <<'EOF' > cold_start_config.pbtxt
buffers { size_kb: 65536 }
data_sources { config { name: "linux.ftrace" ftrace_config { atrace_categories: "gfx" atrace_categories: "view" atrace_categories: "am" atrace_categories: "wm" atrace_apps: "com.githubexplorer.app" } } }
data_sources { config { name: "linux.process_stats" process_stats_config { proc_stats_poll_ms: 500 } } }
duration_ms: 10000
EOF

adb shell perfetto -c - --txt -o /data/misc/perfetto-traces/trace_coldstart.perfetto-trace < cold_start_config.pbtxt &
PERFETTO_PID=$!
sleep 1   # let perfetto connect to `traced` before the app starts, or early launch events are missed
adb shell am start -W com.githubexplorer.app/.MainActivity
wait $PERFETTO_PID

adb pull /data/misc/perfetto-traces/trace_coldstart.perfetto-trace .
```

`am start -W`'s `TotalTime` is a quick sanity number, but it only measures time to first frame drawn — not JS-level interactivity. For the full breakdown, query the pulled trace ordered by `slice.ts` for the app's process:

```python
from perfetto.trace_processor import TraceProcessor

tp = TraceProcessor(trace='trace_coldstart.perfetto-trace')
q = """
select slice.ts, slice.name, thread.tid as tid
from slice
join thread_track on slice.track_id = thread_track.id
join thread using(utid)
join process using(upid)
where process.name like '%githubexplorer%'
order by slice.ts
"""
rows = list(tp.query(q))
t0 = rows[0].ts
for r in rows:
    print(f"{(r.ts - t0)/1e6:8.2f}ms  tid={r.tid}  {r.name}")
tp.close()
```

Look for: Zygote fork → `.so` loading → `Choreographer#doFrame` (first native frame) → `ReactInstance.initialize` (JS starts) → first `MountItemDispatcher::mountViews` (first real React content).
