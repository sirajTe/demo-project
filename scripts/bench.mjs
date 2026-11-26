// Search-interaction benchmark. Run with `npm run bench -- --label baseline`.
// Builds nothing itself: `npm run bench` runs `build:profile` first.
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";

const { values: args } = parseArgs({
  options: {
    label: { type: "string", default: "baseline" },
    cpu: { type: "string", default: "4" },
    port: { type: "string", default: "4173" },
    warmup: { type: "string", default: "1" },
    headed: { type: "boolean", default: false },
  },
});

// 20 search interactions (one keystroke each). The sequence starts and ends with an
// empty search box, so the same 20 interactions run for every implementation.
export const SEARCH_KEYS = [
  ..."john",
  ...Array(4).fill("Backspace"),
  ..."active",
  ...Array(6).fill("Backspace"),
];
const TARGET_P95_MS = 200;
const EXPECTED_USERS = "15,000 users loaded";
const url = `http://localhost:${args.port}/`;

function percentile(values, p) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

function stats(values) {
  const mean = values.reduce((sum, v) => sum + v, 0) / (values.length || 1);
  return {
    count: values.length,
    mean: round(mean),
    p50: round(percentile(values, 50)),
    p95: round(percentile(values, 95)),
    max: round(Math.max(0, ...values)),
  };
}

const round = (n) => Math.round(n * 10) / 10;

async function startPreview() {
  const server = spawn("npx", ["vite", "preview", "--port", args.port, "--strictPort"], {
    stdio: ["ignore", "ignore", "inherit"],
  });
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(url)).ok) return server;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  server.kill();
  throw new Error(`Preview server did not start on ${url}`);
}

async function waitForNextPaint(page) {
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 50)))),
  );
}

async function runSequence(page, search, record) {
  const samples = [];
  for (const key of SEARCH_KEYS) {
    await page.evaluate(() => {
      window.__eventEntries = [];
      window.__perf.reset();
    });
    await search.press(key);
    await waitForNextPaint(page);

    if (!record) continue;
    const { entries, metrics, query } = await page.evaluate(() => ({
      entries: window.__eventEntries,
      metrics: window.__perf.snapshot(),
      query: document.querySelector("input[type=search]").value,
    }));
    const durations = entries.map((e) => e.duration);
    samples.push({
      key,
      query,
      // Event Timing only reports interactions >= 16 ms; null means "under 16 ms".
      latencyMs: durations.length ? Math.max(...durations) : null,
      timings: Object.fromEntries(
        Object.entries(metrics.timings).map(([label, values]) => [label, values.reduce((a, b) => a + b, 0)]),
      ),
      reactCommitMs: metrics.commits.reduce((sum, c) => sum + c.actualDuration, 0),
      commits: metrics.commits.length,
      renderCounts: metrics.renderCounts,
    });
  }
  return samples;
}

const server = await startPreview();
const browser = await chromium.launch({ channel: "chrome", headless: !args.headed });

try {
  const page = await browser.newPage();
  await page.addInitScript(() => {
    window.__eventEntries = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.interactionId) window.__eventEntries.push({ name: entry.name, duration: entry.duration });
      }
    }).observe({ type: "event", durationThreshold: 16, buffered: true });
  });

  await page.goto(url);
  await page.getByText(EXPECTED_USERS).waitFor();
  const rows = await page.locator("tbody tr").count();

  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(args.cpu) });

  const search = page.getByRole("searchbox", { name: "Search users" });
  await search.focus();
  for (let i = 0; i < Number(args.warmup); i++) await runSequence(page, search, false);
  const samples = await runSequence(page, search, true);

  const latencies = samples.map((s) => s.latencyMs ?? 16);
  const timingLabels = [...new Set(samples.flatMap((s) => Object.keys(s.timings)))];
  const renderTotals = {};
  for (const s of samples) {
    for (const [name, count] of Object.entries(s.renderCounts)) {
      renderTotals[name] = (renderTotals[name] ?? 0) + count;
    }
  }

  const result = {
    label: args.label,
    date: new Date().toISOString(),
    environment: {
      browser: `Chrome ${browser.version()}`,
      cpuThrottling: `${args.cpu}x`,
      build: "vite build --mode profile",
      datasetCheck: `${EXPECTED_USERS} (first page rows: ${rows})`,
    },
    interactions: samples.length,
    interactionLatencyMs: stats(latencies),
    interactionsUnder16ms: samples.filter((s) => s.latencyMs === null).length,
    targetP95Ms: TARGET_P95_MS,
    meetsTarget: percentile(latencies, 95) <= TARGET_P95_MS,
    computationMs: Object.fromEntries(
      timingLabels.map((label) => [label, stats(samples.map((s) => s.timings[label] ?? 0))]),
    ),
    reactCommitMs: stats(samples.map((s) => s.reactCommitMs)),
    renderCountsTotal: renderTotals,
    samples,
  };

  await mkdir("bench-results", { recursive: true });
  const file = `bench-results/${args.label}-${result.date.replace(/[:.]/g, "-")}.json`;
  await writeFile(file, JSON.stringify(result, null, 2));

  console.log(`\n${args.label} — ${result.environment.browser}, ${args.cpu}x CPU slowdown`);
  console.table(samples.map((s) => ({ key: s.key, query: s.query, latencyMs: s.latencyMs ?? "<16", commitMs: round(s.reactCommitMs) })));
  console.log("Interaction latency (ms):", result.interactionLatencyMs);
  console.log("Computation per interaction (ms):");
  console.table(result.computationMs);
  console.log("React commit duration per interaction (ms):", result.reactCommitMs);
  console.log(`Component renders across ${samples.length} interactions:`, renderTotals);
  console.log(`p95 target ${TARGET_P95_MS} ms: ${result.meetsTarget ? "met" : "NOT met"}`);
  console.log(`Saved ${file}`);
} finally {
  await browser.close();
  server.kill();
}
