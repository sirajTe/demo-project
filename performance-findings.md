# Performance Findings — User Dashboard Search

## Test conditions

| Setting | Value |
|---|---|
| Browser | Google Chrome (version: ) |
| Machine | |
| CPU throttling | 4× slowdown |
| Build | `npm run build:profile` (production build with React profiling enabled) |
| Dataset | 15,000 users, seed `20240611` (`src/data/users.ts`) |
| Search interactions | 20 keystrokes: `john`, 4× Backspace, `active`, 6× Backspace (`scripts/bench.mjs`) |
| Target | p95 search interaction latency ≤ 200 ms |

## 1. Initial application behaviour

<!-- What happens on each keystroke: which state changes, what recalculates, which components render. -->

## 2. Baseline performance measurements

| Metric | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| Interaction latency p50 (ms) | | | |
| Interaction latency p95 (ms) | | | |
| Interaction latency max (ms) | | | |
| Filter time, mean per interaction (ms) | | | |
| Sort time, mean per interaction (ms) | | | |
| Status counts time, mean per interaction (ms) | | | |
| Summary time, mean per interaction (ms) | | | |
| React commit duration p95 (ms) | | | |
| SummaryCard renders (20 interactions) | | | |
| Meets p95 ≤ 200 ms | | | |

Result files:

## 3. Problems identified

### Issue 1 — Slow filtering

<!-- Evidence: profiler flame chart, timings, functions involved. -->

### Issue 2 — Unnecessary component rendering

<!-- Evidence: React DevTools Profiler, render counts, components involved. -->

## 4. Approach A — Reduce unnecessary rendering

Files changed:

Changes:

| Metric | Baseline | Approach A |
|---|---|---|
| Interaction latency p95 (ms) | | |
| React commit duration p95 (ms) | | |
| SummaryCard renders (20 interactions) | | |
| Meets target | | |

Observations:

## 5. Approach B — Improve filtering performance

Files changed:

Changes:

| Metric | Baseline | Approach B |
|---|---|---|
| Interaction latency p95 (ms) | | |
| Filter time, mean (ms) | | |
| Sort time, mean (ms) | | |
| Status counts time, mean (ms) | | |
| Meets target | | |

Observations:

## 6. Combined implementation

Files changed (limit: 3 production source files):

Changes:

## 7. Final performance measurements

| Metric | Baseline | Approach A | Approach B | Combined |
|---|---|---|---|---|
| Interaction latency p50 (ms) | | | | |
| Interaction latency p95 (ms) | | | | |
| Filter time, mean (ms) | | | | |
| React commit duration p95 (ms) | | | | |
| SummaryCard renders (20 interactions) | | | | |
| Meets p95 ≤ 200 ms | | | | |

## 8. Engineering decisions and trade-offs

## 9. Remaining issues
