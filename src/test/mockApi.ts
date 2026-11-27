import { vi } from "vitest";
import { getFacets, isFailureQuery, queryInventory } from "../../server/inventoryQuery";
import { parseFilters, parsePageParams } from "../api/contract";

// same responses the mock server sends, just without the network
export function mockResponse(url: string) {
  const { pathname, searchParams } = new URL(url, "http://localhost");
  if (isFailureQuery(searchParams.get("q") ?? "")) {
    return Response.json({ error: "Inventory service unavailable" }, { status: 503 });
  }
  const body = pathname.endsWith("/facets")
    ? getFacets(parseFilters(searchParams))
    : queryInventory(parsePageParams(searchParams));
  return Response.json(body);
}

const abortError = () => new DOMException("The operation was aborted.", "AbortError");

// answers every request straight away, in order
export function installInstantApi() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.signal?.aborted) throw abortError();
    return mockResponse(String(input));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

export interface PendingRequest {
  url: string;
  signal?: AbortSignal;
  aborted: boolean;
  respond(): void;
  fail(status?: number): void;
}

// holds every request until the test calls respond()/fail(), so the test decides
// the order responses come back in
export function installControlledApi() {
  const requests: PendingRequest[] = [];
  const fetchMock = vi.fn(
    (input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((resolve, reject) => {
        const url = String(input);
        const req: PendingRequest = {
          url,
          signal: init?.signal ?? undefined,
          aborted: false,
          respond: () => resolve(mockResponse(url)),
          fail: (status = 503) => resolve(Response.json({ error: "Failed" }, { status })),
        };
        const onAbort = () => {
          req.aborted = true;
          reject(abortError());
        };
        if (init?.signal?.aborted) onAbort();
        else init?.signal?.addEventListener("abort", onAbort, { once: true });
        requests.push(req);
      }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return { fetchMock, requests };
}
