# Inventory dashboard

React + TypeScript dashboard for 10,000 inventory items (seeded, same data every run).
Data comes from a small mock HTTP API that runs inside the Vite server.

```bash
npm install
npm run dev        # http://localhost:5173
npm test
npm run lint
```

## Mock API

- `GET /api/inventory?q&category&availability&sort&dir&page&pageSize`: one page of items
- `GET /api/inventory/facets?q&category&availability`: category counts and summary totals

Both responses echo back the `query` they answer. The URL builders and types are in
`src/api/contract.ts`.

Response delays are fixed per URL: short searches are slow and longer ones are faster.
Every response has an `X-Mock-Delay-Ms` header. Searching for `fail` returns a 503.
`MOCK_API_DELAY_SCALE=0 npm run dev` turns the delays off.

Requests are real HTTP, so they show up in the DevTools Network tab.

## Benchmark

```bash
npm run bench -- --label baseline
npm run bench:compare -- baseline final
```

Builds the app, starts `vite preview` and runs 20 fixed interaction sequences in Chrome.
Each sequence starts from a fresh page load. Results go to `api-bench-results/`.

| Group | Sequences | What it does |
| --- | --- | --- |
| race | 1–6 | fast typing, overlapping requests |
| filters | 7–11 | category, availability, sort and page changes |
| repeat | 12–18 | the same queries asked again (repeat-query benchmark) |
| errors | 19–20 | refresh, and recovering from an API error |

`--only 12,13` runs specific sequences. `--headed` shows the browser.

What it reports:

- **requests / duplicates:** network requests to `/api/inventory*`. A duplicate is a URL
  that was already requested earlier in the same sequence.
- **aborted:** requests cancelled before the response came back.
- **stale arrivals:** responses that came back after a newer request to the same endpoint
  had already started.
- **stale renders:** times the table, toolbar or summary cards switched to data that
  isn't for their current request.
- **cache hits:** whatever the app reports through `recordCacheHit()` in
  `src/api/apiMetrics.ts`.
- **correct:** every step ends up showing the right data, with no stale renders and the
  error banner only when expected.

Test helpers are in `src/test/mockApi.ts`. `installControlledApi()` holds every request
until the test answers it, so a test can choose the order responses arrive in.
