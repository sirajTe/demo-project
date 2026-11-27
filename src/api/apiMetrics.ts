// Request log for debugging + the bench script. Use window.__api.snapshot() in the console.

type Outcome = "pending" | "ok" | "error" | "aborted";

interface RequestEntry {
  url: string;
  startedAt: number;
  endedAt?: number;
  outcome: Outcome;
}

interface CacheHit {
  url: string;
  kind: "cache" | "inflight";
  at: number;
}

let requests: RequestEntry[] = [];
let cacheHits: CacheHit[] = [];

export function trackRequest(url: string) {
  const entry: RequestEntry = { url, startedAt: performance.now(), outcome: "pending" };
  requests.push(entry);
  return {
    done(outcome: Exclude<Outcome, "pending">) {
      entry.outcome = outcome;
      entry.endedAt = performance.now();
    },
  };
}

export function recordCacheHit(url: string, kind: CacheHit["kind"] = "cache") {
  cacheHits.push({ url, kind, at: performance.now() });
}

export function resetApiMetrics() {
  requests = [];
  cacheHits = [];
}

export function getApiMetrics() {
  return { requests, cacheHits };
}

declare global {
  interface Window {
    __api: { reset: typeof resetApiMetrics; snapshot: typeof getApiMetrics };
  }
}

if (typeof window !== "undefined") {
  window.__api = { reset: resetApiMetrics, snapshot: getApiMetrics };
}
