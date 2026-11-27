// npm run bench:compare                          -> baseline vs final
// npm run bench:compare -- baseline candidate-a candidate-b final
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const labels = process.argv.length > 2 ? process.argv.slice(2) : ["baseline", "final"];
const dir = "api-bench-results";

async function latest(label) {
  const files = (await readdir(dir).catch(() => [])).filter((f) => f.startsWith(`${label}-`) && f.endsWith(".json"));
  if (files.length === 0) throw new Error(`No "${label}" results in ${dir}. Run: npm run bench -- --label ${label}`);
  return JSON.parse(await readFile(join(dir, files.sort().at(-1)), "utf8"));
}

const runs = await Promise.all(labels.map(latest));

const rows = [
  ["Sequences correct", (r) => `${r.overall.sequencesCorrect}/${r.overall.sequences}`],
  ["Total requests", (r) => r.overall.requests],
  ["Duplicate requests", (r) => r.overall.duplicates],
  ["Aborted requests", (r) => r.overall.aborted],
  ["Stale response arrivals", (r) => r.overall.staleArrivals],
  ["Stale renders", (r) => r.overall.staleRenders],
  ["Cache hit rate (%)", (r) => r.overall.cacheHitRate],
  ["Request duration p95 (ms)", (r) => r.overall.requestDurationMs.p95],
  ["Time to correct result p50 (ms)", (r) => r.overall.settleMs.p50],
  ["Time to correct result p95 (ms)", (r) => r.overall.settleMs.p95],
  ["Steps never correct", (r) => r.overall.settleMs.neverSettled],
  ["Repeat-query requests", (r) => r.groups.repeat?.requests],
  ["Repeat-query duplicates", (r) => r.groups.repeat?.duplicates],
];

console.log(`\n${runs[0].environment.browser}, ${runs[0].overall.sequences} sequences\n`);
console.table(rows.map(([metric, get]) => Object.fromEntries([["metric", metric], ...runs.map((r, i) => [labels[i], get(r)])])));

const base = runs[0].groups.repeat;
for (const [i, r] of runs.entries()) {
  if (i === 0 || !base || !r.groups.repeat) continue;
  const cut = Math.round((1 - r.groups.repeat.requests / base.requests) * 100);
  console.log(`${labels[i]}: repeat-query requests ${cut}% lower than ${labels[0]} (target >= 50%)`);
}
