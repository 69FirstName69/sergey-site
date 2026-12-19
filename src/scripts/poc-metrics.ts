export interface PocMetricsSnapshot {
  fps: number;
  longTasks: number;
  maxLongTask: number;
  inp: number;
  memoryMB: number | null;
}

export function startPocMetrics(outputId: string): () => void {
  const output = document.getElementById(outputId);
  if (!output) return () => {};

  let frames = 0;
  let lastTime = performance.now();
  let fps = 0;
  let rafId = 0;
  let longTasks = 0;
  let maxLongTask = 0;

  // INP: per-interaction latency = max duration across all events of that interaction.
  // Group by interactionId — pointerdown + pointerup + click share one id and count
  // as ONE interaction, not three. Continuous events (wheel, mousemove, pointermove,
  // scroll) have interactionId === 0 or undefined and are ignored — those were the
  // source of the false 768 ms.
  const interactionLatencies = new Map<number, number>();

  const computeInp = (): number => {
    if (interactionLatencies.size === 0) return 0;
    let max = 0;
    for (const latency of interactionLatencies.values()) {
      if (latency > max) max = latency;
    }
    return Math.round(max);
  };

  const render = () => {
    const memory = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    const memoryMB = memory ? Math.round(memory.usedJSHeapSize / 1048576) : null;
    const snapshot: PocMetricsSnapshot = {
      fps,
      longTasks,
      maxLongTask: Math.round(maxLongTask),
      inp: computeInp(),
      memoryMB,
    };
    output.textContent = JSON.stringify(snapshot, null, 2);
  };

  // FPS — unchanged.
  const loop = (now: number) => {
    frames += 1;
    const delta = now - lastTime;
    if (delta >= 1000) {
      fps = Math.round((frames * 1000) / delta);
      frames = 0;
      lastTime = now;
      render();
    }
    rafId = requestAnimationFrame(loop);
  };

  // Long tasks — unchanged, but observe via `type:` (buffered) instead of `entryTypes`.
  const longTaskObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      longTasks += 1;
      maxLongTask = Math.max(maxLongTask, entry.duration);
    }
    render();
  });
  try {
    longTaskObserver.observe({ type: 'longtask', buffered: true });
  } catch {
    // Older browsers: no longtask — FPS still works.
  }

  // INP — only discrete interactions (click / keydown / pointerdown).
  // Per Event Timing API spec: interactionId === 0 or undefined for continuous
  // events (wheel, mousemove, pointermove, scroll). We filter them out.
  const eventObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const e = entry as PerformanceEntry & { interactionId?: number };
      const id = e.interactionId;
      if (!id) continue; // continuous, not an interaction
      const prev = interactionLatencies.get(id) ?? 0;
      if (e.duration > prev) interactionLatencies.set(id, e.duration);
    }
    render();
  });
  try {
    eventObserver.observe({
      type: 'event',
      buffered: true,
      // 16 ms is the documented minimum. Below this an interaction is fast enough
      // to never be the INP, so missing it does not bias the value.
      durationThreshold: 16,
    } as PerformanceObserverInit);
  } catch {
    // Older browsers: no Event Timing API — INP stays 0.
  }

  rafId = requestAnimationFrame(loop);
  render();

  return () => {
    cancelAnimationFrame(rafId);
    longTaskObserver.disconnect();
    eventObserver.disconnect();
  };
}