#!/usr/bin/env python3
"""
Renders an FPS + RSS memory chart from a Perfetto trace recorded via the
`adb shell perfetto` commands in docs/PERFORMANCE.md.

Usage:
    pip install perfetto matplotlib
    python3 scripts/perf-chart.py trace.perfetto-trace [--process com.githubexplorer.app] [--out perf_chart.png]
"""

import argparse

import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt
from perfetto.trace_processor import TraceProcessor

FRAME_SLICE_CANDIDATES = ['Choreographer#doFrame', 'Choreographer#scheduleVsyncLocked']


def query_memory(tp, process_name):
    q = f"""
      select ts, value from counter
      join process_counter_track on counter.track_id = process_counter_track.id
      join process using(upid)
      where process.name = '{process_name}' and process_counter_track.name = 'mem.rss'
      order by ts
    """
    return list(tp.query(q))


def query_frame_events(tp, process_name):
    for slice_name in FRAME_SLICE_CANDIDATES:
        q = f"""
          select slice.ts as ts from slice
          join thread_track on slice.track_id = thread_track.id
          join thread using(utid)
          join process using(upid)
          where process.name = '{process_name}' and slice.name = '{slice_name}'
          order by slice.ts
        """
        rows = list(tp.query(q))
        if rows:
            print(f'Using frame slice "{slice_name}" ({len(rows)} events)')
            return rows
    return []


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('trace_file')
    parser.add_argument('--process', default='com.githubexplorer.app')
    parser.add_argument('--out', default='perf_chart.png')
    args = parser.parse_args()

    tp = TraceProcessor(trace=args.trace_file)

    mem_rows = query_memory(tp, args.process)
    frame_rows = query_frame_events(tp, args.process)

    tp.close()

    fig, axes = plt.subplots(2, 1, figsize=(10, 8))

    if len(frame_rows) > 1:
        f0 = frame_rows[0].ts
        frame_t = [(r.ts - f0) / 1e9 for r in frame_rows[1:]]
        fps_inst = [
            1000.0 / ((frame_rows[i + 1].ts - frame_rows[i].ts) / 1e6)
            for i in range(len(frame_rows) - 1)
        ]
        axes[0].plot(frame_t, fps_inst, linewidth=0.8, color='#3b82f6')
        axes[0].axhline(60, color='gray', linestyle='--', linewidth=0.8, label='60 fps target')
        axes[0].set_ylim(0, 90)
        axes[0].legend()
    else:
        axes[0].text(0.5, 0.5, 'No frame events found', ha='center', va='center')
    axes[0].set_title('Instantaneous FPS')
    axes[0].set_xlabel('time (s)')
    axes[0].set_ylabel('fps')

    if mem_rows:
        t0 = mem_rows[0].ts
        mem_t = [(r.ts - t0) / 1e9 for r in mem_rows]
        mem_v = [r.value / 1e6 for r in mem_rows]
        axes[1].plot(mem_t, mem_v, linewidth=1.5, color='#ef4444', marker='o', markersize=3)
    else:
        axes[1].text(0.5, 0.5, 'No mem.rss counters found', ha='center', va='center')
    axes[1].set_title('RSS memory')
    axes[1].set_xlabel('time (s)')
    axes[1].set_ylabel('MB')

    plt.tight_layout()
    plt.savefig(args.out, dpi=150)
    print(f'Saved {args.out}')


if __name__ == '__main__':
    main()
