// Compare two benchmark runs side by side. Run with `npm run bench:compare`.
// Uses the newest bench-results/<label>-*.json for each label.
//
//   npm run bench:compare                                    # before vs after, both in ./bench-results
//   npm run bench:compare -- --after-dir ../demo-project-fixed
//   npm run bench:compare -- --before baseline --after combined
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

const { values: args } = parseArgs({
  options: {
    before: { type: "string", default: "before" },
    after: { type: "string", default: "after" },
    "before-dir": { type: "string", default: "." },
    "after-dir": { type: "string", default: "." },
  },
});

async function latestResult(dir, label) {
  const resultsDir = join(dir, "bench-results");
  let files;
  try {
    files = await readdir(resultsDir);
  } catch {
    throw new Error(`No bench-results folder in ${dir}. Run: npm run bench -- --label ${label}`);
  }
  // Timestamps in the file names sort correctly as text, so the last match is the newest.
  const matches = files.filter((f) => f.startsWith(`${label}-`) && f.endsWith(".json")).sort();
  if (matches.length === 0) {
    throw new Error(`No "${label}" results in ${resultsDir}. Run: npm run bench -- --label ${label}`);
  }
  const file = join(resultsDir, matches.at(-1));
  return { file, data: JSON.parse(await readFile(file, "utf8")) };
}

const mean = (result, label) => result.computationMs[label]?.mean;
const renders = (result, name) => result.renderCountsTotal[name] ?? 0;

function change(before, after) {
  if (typeof before !== "number" || typeof after !== "number" || before === 0) return "";
  const pct = Math.round(((after - before) / before) * 100);
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

const before = await latestResult(args["before-dir"], args.before);
const after = await latestResult(args["after-dir"], args.after);
const a = before.data;
const b = after.data;

const metrics = [
  ["Interaction latency p50 (ms)", a.interactionLatencyMs.p50, b.interactionLatencyMs.p50],
  ["Interaction latency p95 (ms)", a.interactionLatencyMs.p95, b.interactionLatencyMs.p95],
  ["Interaction latency max (ms)", a.interactionLatencyMs.max, b.interactionLatencyMs.max],
  ...["statusCounts", "filter", "sort", "summary"].map((label) => [
    `${label} mean (ms)`,
    mean(a, label),
    mean(b, label),
  ]),
  ["React commit p95 (ms)", a.reactCommitMs.p95, b.reactCommitMs.p95],
  ["SummaryCard renders", renders(a, "SummaryCard"), renders(b, "SummaryCard")],
  ["SummaryCards renders", renders(a, "SummaryCards"), renders(b, "SummaryCards")],
  ["Meets p95 target", a.meetsTarget, b.meetsTarget],
];

console.log(`\n${args.before}: ${before.file}`);
console.log(`${args.after}: ${after.file}`);
console.log(`${a.environment.browser}, ${a.environment.cpuThrottling} CPU slowdown, ${a.interactions} interactions\n`);
console.table(
  metrics.map(([metric, x, y]) => ({
    metric,
    [args.before]: x ?? "—",
    [args.after]: y ?? "—",
    change: change(x, y),
  })),
);
