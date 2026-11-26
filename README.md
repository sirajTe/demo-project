# demo-project — user dashboard performance investigation

React 19 + TypeScript + Vite dashboard with 15,000 deterministic users. It intentionally ships with two
unfixed performance problems (slow filtering, unnecessary re-renders) to investigate.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:5173 |
| `npm test` | Vitest unit + component tests |
| `npm run typecheck` / `npm run lint` | TypeScript and oxlint |
| `npm run build` | Production build |
| `npm run build:profile` | Production build using `react-dom/profiling` (unminified) |
| `npm run bench -- --label baseline` | Profiling build + 20 search interactions in Chrome at 4× CPU slowdown |

`bench` options: `--label <name>`, `--cpu <rate>` (default 4), `--warmup <passes>` (default 1), `--headed`.
Results are written to `bench-results/<label>-<timestamp>.json`.

## Where things live

| File | Role |
|---|---|
| `src/data/users.ts` | Seeded dataset generator (`USERS`) |
| `src/data/userQueries.ts` | Search, filter, sort, status counts, summary |
| `src/state/dashboardState.ts` | Reducer for filters, sort and page |
| `src/component/Dashboard` | Owns state, derives data, renders the page |
| `src/component/SummaryCards`, `UserToolbar`, `UserTable`, `Pagination`, `StatusBadge` | UI components |
| `src/perf/metrics.ts` | Measurement only: `timed()`, `useRenderCount()`, Profiler callback, `window.__perf` |
| `scripts/bench.mjs` | Benchmark runner (Event Timing API for interaction latency) |

## Measuring manually

In the browser console, `window.__perf.reset()`, interact, then `window.__perf.snapshot()` returns
computation timings, render counts per component and React Profiler commits. `timed()` labels also
appear in the Chrome Performance panel's **Timings** track.
