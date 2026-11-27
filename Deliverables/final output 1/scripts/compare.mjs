// Compare benchmark runs side by side. Run with `npm run bench:compare`.
// Uses the newest bench-results/<label>-*.json for each label. The first label is the
// reference: every other column also shows its % change against it.
//
//   npm run bench:compare                                         # before, candidate-a, candidate-b, combined
//   npm run bench:compare -- --labels before,combined             # any labels, in this order
//   npm run bench:compare -- --before baseline --after combined   # two runs (older form)
//   npm run bench:compare -- --dir ../demo-project-fixed          # read bench-results from another folder
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

const DEFAULT_LABELS = ["before", "candidate-a", "candidate-b", "combined"];

const { values: args } = parseArgs({
  options: {
    labels: { type: "string" },
    before: { type: "string" },
    after: { type: "string" },
    dir: { type: "string", default: "." },
  },
});

const labels = args.labels
  ? args.labels.split(",").map((l) => l.trim()).filter(Boolean)
  : args.before || args.after
    ? [args.before ?? "before", args.after ?? "after"]
    : DEFAULT_LABELS;

async function latestResult(dir, label) {
  const resultsDir = join(dir, "bench-results");
  let files;
  try {
    files = await readdir(resultsDir);
  } catch {
    return { error: `no bench-results folder in ${dir}` };
  }
  // Timestamps in the file names sort correctly as text, so the last match is the newest.
  const matches = files.filter((f) => f.startsWith(`${label}-`) && f.endsWith(".json")).sort();
  if (matches.length === 0) return { error: `not run yet — npm run bench -- --label ${label}` };
  const file = join(resultsDir, matches.at(-1));
  const data = JSON.parse(await readFile(file, "utf8"));
  // The label inside the file must match its name, otherwise the column would be mislabelled.
  if (data.label !== label) return { file, error: `${file} contains label "${data.label}"` };
  return { file, data };
}

const results = await Promise.all(labels.map((label) => latestResult(args.dir, label)));
const runs = labels
  .map((label, i) => ({ label, ...results[i] }))
  .filter((run) => {
    if (run.error) console.warn(`Skipping "${run.label}": ${run.error}`);
    return !run.error;
  });

if (runs.length === 0) {
  console.error("No benchmark results to compare.");
  process.exit(1);
}

const mean = (r, label) => r.computationMs[label]?.mean ?? 0;
const renders = (r, name) => r.renderCountsTotal[name] ?? 0;

const METRICS = [
  ["Interaction latency p50 (ms)", (r) => r.interactionLatencyMs.p50],
  ["Interaction latency p95 (ms)", (r) => r.interactionLatencyMs.p95],
  ["Interaction latency max (ms)", (r) => r.interactionLatencyMs.max],
  ...["statusCounts", "filter", "sort", "summary"].map((label) => [
    `${label} mean (ms)`,
    (r) => mean(r, label),
  ]),
  ["React commit mean (ms)", (r) => r.reactCommitMs.mean],
  ["React commit p95 (ms)", (r) => r.reactCommitMs.p95],
  ["SummaryCard renders", (r) => renders(r, "SummaryCard")],
  ["SummaryCards renders", (r) => renders(r, "SummaryCards")],
  ["Dashboard renders", (r) => renders(r, "Dashboard")],
  ["Meets p95 target", (r) => r.meetsTarget],
];

function change(reference, value) {
  if (typeof reference !== "number" || typeof value !== "number" || reference === 0) return "";
  const pct = Math.round(((value - reference) / reference) * 100);
  return ` (${pct > 0 ? "+" : ""}${pct}%)`;
}

const reference = runs[0];
console.log("");
for (const run of runs) console.log(`${run.label}: ${run.file}`);

// Runs are only comparable when they were measured under the same conditions.
const conditions = (r) =>
  `${r.environment.browser}, ${r.environment.cpuThrottling} CPU slowdown, ${r.interactions} interactions, ${r.environment.datasetCheck}`;
const refConditions = conditions(reference.data);
console.log(`\n${refConditions}`);
for (const run of runs.slice(1)) {
  if (conditions(run.data) !== refConditions) {
    console.warn(`Warning: "${run.label}" ran under different conditions: ${conditions(run.data)}`);
  }
}
console.log(`% change is against "${reference.label}". p95 target: ${reference.data.targetP95Ms} ms\n`);

console.table(
  METRICS.map(([metric, get]) => {
    const row = { metric };
    const refValue = get(reference.data);
    for (const run of runs) {
      const value = get(run.data);
      row[run.label] = run === reference ? value : `${value}${change(refValue, value)}`;
    }
    return row;
  }),
);
