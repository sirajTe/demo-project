// npm run bench -- --label baseline
// Runs 20 fixed interaction sequences in Chrome against the production build.
// Each sequence starts from a fresh page load, so nothing carries over between them.
// Request numbers come from the browser's network events, not from the app code.
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";

const { values: args } = parseArgs({
  options: {
    label: { type: "string", default: "baseline" },
    port: { type: "string", default: "4174" },
    cpu: { type: "string", default: "1" },
    "type-delay": { type: "string", default: "35" },
    "settle-timeout": { type: "string", default: "3000" },
    only: { type: "string" },
    headed: { type: "boolean", default: false },
  },
});

const url = `http://localhost:${args.port}/`;
const TYPE_DELAY = Number(args["type-delay"]);
const SETTLE_TIMEOUT = Number(args["settle-timeout"]);

const type = (text) => ({ name: `type '${text}'`, run: (ui) => ui.type(text) });
const clear = { name: "clear search", run: (ui) => ui.clear() };
const backspace = (n) => ({ name: `backspace x${n}`, run: (ui) => ui.backspace(n) });
const category = (value) => ({ name: `category ${value}`, run: (ui) => ui.category(value) });
const click = (label) => ({ name: label, run: (ui) => ui.click(label) });
const sort = (label) => ({ name: `sort ${label}`, run: (ui) => ui.sort(label) });
const searchFail = { name: "type 'fail'", run: (ui) => ui.type("fail"), expectError: true };

// group "race": fast typing / overlapping requests
// group "filters": filter, sort and page changes
// group "repeat": the same queries asked more than once (repeat-query benchmark)
// group "errors": refresh and error recovery
const SEQUENCES = [
  { id: 1, group: "race", steps: [type("steel")] },
  { id: 2, group: "race", steps: [type("brass valve")] },
  { id: 3, group: "race", steps: [type("copper"), backspace(3)] },
  { id: 4, group: "race", steps: [type("hammer"), category("Tools")] },
  { id: 5, group: "race", steps: [type("pine board")] },
  { id: 6, group: "race", steps: [type("safety"), clear] },
  { id: 7, group: "filters", steps: [category("Plumbing"), click("Out of stock")] },
  { id: 8, group: "filters", steps: [sort("Unit price"), sort("Unit price"), sort("Name")] },
  { id: 9, group: "filters", steps: [click("Next"), click("Next"), click("Previous")] },
  { id: 10, group: "filters", steps: [type("steel"), click("Next")] },
  { id: 11, group: "filters", steps: [category("Garden"), sort("Quantity"), click("Next")] },
  { id: 12, group: "repeat", steps: [type("steel"), clear, type("steel")] },
  { id: 13, group: "repeat", steps: [type("brass"), clear, type("brass"), clear] },
  { id: 14, group: "repeat", steps: [category("Tools"), category("Paint"), category("Tools"), category("Paint")] },
  { id: 15, group: "repeat", steps: [click("Next"), click("Previous"), click("Next"), click("Previous")] },
  { id: 16, group: "repeat", steps: [click("Low stock"), click("Any availability"), click("Low stock"), click("Any availability")] },
  { id: 17, group: "repeat", steps: [type("valve"), category("Plumbing"), category("all"), category("Plumbing")] },
  { id: 18, group: "repeat", steps: [sort("SKU"), sort("SKU"), sort("SKU"), sort("SKU")] },
  { id: 19, group: "errors", steps: [type("steel"), click("Refresh")] },
  { id: 20, group: "errors", steps: [searchFail, clear] },
];

function percentile(values, p) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

const round = (n) => (n === null ? null : Math.round(n * 10) / 10);
const stats = (values) => ({
  count: values.length,
  p50: round(percentile(values, 50)),
  p95: round(percentile(values, 95)),
  max: values.length ? round(Math.max(...values)) : null,
});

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

// ---- network log ----

let network = [];
let seq = 0;

function trackNetwork(page) {
  const entries = new Map();
  page.on("request", (request) => {
    const u = new URL(request.url());
    if (!u.pathname.startsWith("/api/inventory")) return;
    const entry = {
      seq: seq++,
      endpoint: u.pathname.endsWith("/facets") ? "facets" : "page",
      key: u.pathname + u.search,
      startedAt: performance.now(),
      endedAt: null,
      outcome: "pending",
      step: null,
    };
    entries.set(request, entry);
    network.push(entry);
  });
  page.on("requestfinished", async (request) => {
    const entry = entries.get(request);
    if (!entry) return;
    entry.endedAt = performance.now();
    const res = await request.response();
    entry.outcome = res && res.ok() ? "ok" : "error";
  });
  page.on("requestfailed", (request) => {
    const entry = entries.get(request);
    if (!entry) return;
    entry.endedAt = performance.now();
    entry.outcome = /abort/i.test(request.failure()?.errorText ?? "") ? "aborted" : "failed";
  });
}

async function waitForNetworkIdle(quietMs = 150, timeoutMs = 6000) {
  const start = Date.now();
  let quietSince = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (network.some((e) => e.outcome === "pending")) quietSince = Date.now();
    else if (Date.now() - quietSince >= quietMs) return;
    await new Promise((r) => setTimeout(r, 20));
  }
}

function countDuplicates(entries) {
  const seen = new Set();
  let dupes = 0;
  for (const e of entries) {
    if (seen.has(e.key)) dupes++;
    seen.add(e.key);
  }
  return dupes;
}

// a response is stale if a newer request to the same endpoint (for different data)
// had already started before it came back
function countStaleArrivals(entries) {
  return entries.filter(
    (e) =>
      e.outcome === "ok" &&
      entries.some(
        (o) => o.endpoint === e.endpoint && o.seq > e.seq && o.key !== e.key && o.startedAt < e.endedAt,
      ),
  ).length;
}

// ---- in-page helpers ----

// counts every time a view switches to data that isn't for its current request
function installProbes() {
  window.__bench = { staleRenders: 0 };
  const pairs = { "data-result-key": "data-request-key", "data-facets-key": "data-facets-request-key" };
  new MutationObserver((records) => {
    for (const r of records) {
      const shown = r.target.getAttribute(r.attributeName);
      if (shown && shown !== r.target.getAttribute(pairs[r.attributeName])) window.__bench.staleRenders++;
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: Object.keys(pairs) });
}

// every view shows data for its current request, nothing loading, and the error banner
// only when we expect one
function isSettled(expectError) {
  const table = document.querySelector("[data-request-key]");
  const facets = [...document.querySelectorAll("[data-facets-request-key]")];
  if (!table || facets.length === 0) return false;
  if (table.getAttribute("aria-busy") === "true") return false;
  const hasError = !!document.querySelector("[role=alert]");
  if (expectError) return hasError;
  return (
    !hasError &&
    table.dataset.resultKey === table.dataset.requestKey &&
    facets.every((el) => el.dataset.facetsKey === el.dataset.facetsRequestKey)
  );
}

// ---- run ----

async function runSequence(page, sequence) {
  await page.goto(url);
  await page.waitForFunction(isSettled, false, { timeout: 10_000, polling: "raf" });
  await waitForNetworkIdle();
  network = [];
  await page.evaluate(() => {
    window.__api.reset();
    window.__bench.staleRenders = 0;
  });

  const search = page.getByRole("searchbox", { name: "Search inventory" });
  const ui = {
    type: (text) => search.pressSequentially(text, { delay: TYPE_DELAY }),
    clear: () => search.fill(""),
    backspace: async (n) => {
      for (let i = 0; i < n; i++) await search.press("Backspace", { delay: TYPE_DELAY });
    },
    category: (value) => page.getByRole("combobox").selectOption(value),
    click: (name) => page.getByRole("button", { name, exact: true }).click(),
    sort: (label) => page.getByRole("button", { name: new RegExp(`^${label}`) }).click(),
  };

  const steps = [];
  for (const [index, step] of sequence.steps.entries()) {
    const firstSeq = seq;
    const staleBefore = await page.evaluate(() => window.__bench.staleRenders);
    const expectError = !!step.expectError;

    await step.run(ui);
    const actionEnd = performance.now();

    let settleMs = null;
    try {
      await page.waitForFunction(isSettled, expectError, { timeout: SETTLE_TIMEOUT, polling: "raf" });
      settleMs = performance.now() - actionEnd;
    } catch {
      // stuck on the wrong data
    }

    // let late responses land, then check again
    await waitForNetworkIdle();
    const correct = settleMs !== null && (await page.evaluate(isSettled, expectError));
    const staleRenders = (await page.evaluate(() => window.__bench.staleRenders)) - staleBefore;

    for (const e of network) if (e.seq >= firstSeq && e.step === null) e.step = index;
    steps.push({
      step: step.name,
      requests: network.filter((e) => e.step === index).length,
      settleMs: round(settleMs),
      staleRenders,
      correct,
    });
  }

  const { cacheHits } = await page.evaluate(() => window.__api.snapshot());
  return {
    id: sequence.id,
    group: sequence.group,
    steps,
    requests: network.length,
    duplicates: countDuplicates(network),
    aborted: network.filter((e) => e.outcome === "aborted").length,
    staleArrivals: countStaleArrivals(network),
    staleRenders: steps.reduce((sum, s) => sum + s.staleRenders, 0),
    cacheHits: cacheHits.length,
    correct: steps.every((s) => s.correct && s.staleRenders === 0),
    network: network.map((e) => ({
      endpoint: e.endpoint,
      key: e.key,
      outcome: e.outcome,
      step: e.step,
      durationMs: e.endedAt === null ? null : round(e.endedAt - e.startedAt),
    })),
  };
}

function summarize(runs) {
  const sum = (key) => runs.reduce((total, r) => total + r[key], 0);
  const requests = sum("requests");
  const cacheHits = sum("cacheHits");
  const steps = runs.flatMap((r) => r.steps);
  const durations = runs.flatMap((r) => r.network.filter((e) => e.outcome === "ok").map((e) => e.durationMs));
  return {
    sequences: runs.length,
    sequencesCorrect: runs.filter((r) => r.correct).length,
    requests,
    duplicates: sum("duplicates"),
    aborted: sum("aborted"),
    staleArrivals: sum("staleArrivals"),
    staleRenders: sum("staleRenders"),
    cacheHits,
    cacheHitRate: round((cacheHits / Math.max(1, cacheHits + requests)) * 100),
    requestDurationMs: stats(durations),
    settleMs: {
      ...stats(steps.map((s) => s.settleMs).filter((v) => v !== null)),
      neverSettled: steps.filter((s) => s.settleMs === null).length,
    },
  };
}

const sequences = args.only ? SEQUENCES.filter((s) => args.only.split(",").includes(String(s.id))) : SEQUENCES;
const server = await startPreview();
const browser = await chromium.launch({ channel: "chrome", headless: !args.headed });

try {
  const page = await browser.newPage();
  await page.addInitScript(installProbes);
  trackNetwork(page);
  if (Number(args.cpu) > 1) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(args.cpu) });
  }

  const runs = [];
  for (const sequence of sequences) {
    const run = await runSequence(page, sequence);
    runs.push(run);
    process.stdout.write(`  #${run.id} ${run.group.padEnd(7)} ${run.correct ? "ok   " : "WRONG"} ${run.requests} requests\n`);
  }

  const groups = Object.fromEntries(
    [...new Set(runs.map((r) => r.group))].map((g) => [g, summarize(runs.filter((r) => r.group === g))]),
  );

  const result = {
    label: args.label,
    date: new Date().toISOString(),
    environment: {
      browser: `Chrome ${browser.version()}`,
      cpuThrottling: `${args.cpu}x`,
      typingDelayMs: TYPE_DELAY,
      build: "vite build + vite preview (mock api middleware)",
    },
    overall: summarize(runs),
    groups,
    sequences: runs,
  };

  await mkdir("api-bench-results", { recursive: true });
  const file = `api-bench-results/${args.label}-${result.date.replace(/[:.]/g, "-")}.json`;
  await writeFile(file, JSON.stringify(result, null, 2));

  console.log(`\n${args.label} - ${result.environment.browser}, ${args.cpu}x CPU, ${TYPE_DELAY}ms between keys`);
  console.table(
    runs.map((r) => ({
      seq: r.id,
      group: r.group,
      requests: r.requests,
      duplicates: r.duplicates,
      aborted: r.aborted,
      staleArrivals: r.staleArrivals,
      staleRenders: r.staleRenders,
      cacheHits: r.cacheHits,
      correct: r.correct,
    })),
  );
  const { requestDurationMs, settleMs, ...overall } = result.overall;
  console.log("Overall:", overall);
  console.log("Request duration (ms):", requestDurationMs);
  console.log("Time to correct result (ms):", settleMs);
  if (groups.repeat) {
    console.log("Repeat-query group:", { requests: groups.repeat.requests, duplicates: groups.repeat.duplicates });
  }
  console.log(`Saved ${file}`);
} finally {
  await browser.close();
  server.kill();
}
