# Performance

- **Cold-start / TTI** — `@shopify/react-native-performance` (`src/shared/lib/performance.ts`).
- **Component render performance** — [Reassure](https://github.com/callstack/reassure) via `*.perf-test.tsx`.
- **FPS / memory on-device** — Perfetto.

## Reassure

```bash
yarn perf
```

Diff against `main`: `yarn perf --baseline` on `main`, then `yarn perf` on your branch.

## Perfetto

```
open the app  →  yarn perf:monitor  →  do stuff in the app  →  yarn perf:chart <trace-file>
```

```bash
yarn perf:monitor --duration 20 --out trace.perfetto-trace
pip install perfetto matplotlib
yarn perf:chart trace.perfetto-trace
```

Saves `perf_chart.png` (FPS + RSS memory). Or open the trace file at [ui.perfetto.dev](https://ui.perfetto.dev).

![FPS and RSS memory chart, release build](screenshots/perf_chart.png)

Cold-start trace (no interaction needed — force-stops and relaunches the app):

```bash
yarn perf:monitor --cold-start --out trace_coldstart.perfetto-trace
```
