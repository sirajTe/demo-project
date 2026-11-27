import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import { API_BASE, parseFilters, parsePageParams } from "../src/api/contract.ts";
import { getFacets, isFailureQuery, queryInventory, responseDelayMs } from "./inventoryQuery.ts";

// Mock api that runs inside vite dev + vite preview.
// MOCK_API_DELAY_SCALE=0 turns the delays off.
const delayScale = Number(process.env.MOCK_API_DELAY_SCALE ?? "1");

function send(res: ServerResponse, status: number, body: unknown, delay: number) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Mock-Delay-Ms", String(delay));
  res.end(JSON.stringify(body));
}

function handle(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const url = new URL(req.url ?? "/", "http://localhost");
  const isPage = url.pathname === API_BASE;
  const isFacets = url.pathname === `${API_BASE}/facets`;
  if (!isPage && !isFacets) return next();

  const q = url.searchParams.get("q") ?? "";
  const delay = responseDelayMs(url.pathname + url.search, q, delayScale);

  const timer = setTimeout(() => {
    if (isFailureQuery(q)) {
      send(res, 503, { error: "Inventory service unavailable" }, delay);
    } else if (isFacets) {
      send(res, 200, getFacets(parseFilters(url.searchParams)), delay);
    } else {
      send(res, 200, queryInventory(parsePageParams(url.searchParams)), delay);
    }
  }, delay);

  // client went away (abort / reload)
  res.on("close", () => {
    if (!res.writableEnded) clearTimeout(timer);
  });
}

export function mockInventoryApi(): Plugin {
  return {
    name: "mock-inventory-api",
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}
