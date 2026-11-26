import { useEffect, type ProfilerOnRenderCallback } from "react";

// Lightweight measurement hooks used by scripts/bench.mjs and available in the
// browser console as window.__perf. They only record numbers; they never change behaviour.

interface Commit {
  id: string;
  phase: string;
  actualDuration: number;
}

let timings: Record<string, number[]> = {};
let renderCounts: Record<string, number> = {};
let commits: Commit[] = [];

export function timed<T>(label: string, fn: () => T): T {
  const start = performance.now();
  const result = fn();
  const duration = performance.now() - start;
  (timings[label] ??= []).push(duration);
  performance.measure?.(label, { start, duration });
  return result;
}

export function useRenderCount(name: string) {
  useEffect(() => {
    renderCounts[name] = (renderCounts[name] ?? 0) + 1;
  });
}

// React only reports Profiler timings in development or in the profiling build (npm run build:profile).
export const onProfilerRender: ProfilerOnRenderCallback = (id, phase, actualDuration) => {
  commits.push({ id, phase, actualDuration });
};

export function resetMetrics() {
  timings = {};
  renderCounts = {};
  commits = [];
  performance.clearMeasures?.();
}

export function getMetrics() {
  return { timings, renderCounts, commits };
}

declare global {
  interface Window {
    __perf: { reset: typeof resetMetrics; snapshot: typeof getMetrics };
  }
}

if (typeof window !== "undefined") {
  window.__perf = { reset: resetMetrics, snapshot: getMetrics };
}
