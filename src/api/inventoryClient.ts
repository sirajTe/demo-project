import { trackRequest } from "./apiMetrics";
import {
  inventoryFacetsUrl,
  inventoryPageUrl,
  type InventoryFacetsResponse,
  type InventoryFilters,
  type InventoryPageParams,
  type InventoryPageResponse,
} from "./contract";

export interface RequestOptions {
  signal?: AbortSignal;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isAbortError(err: unknown) {
  return err instanceof DOMException && err.name === "AbortError";
}

async function getJson<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const req = trackRequest(url);
  try {
    const res = await fetch(url, { signal: options.signal });
    if (!res.ok) throw new ApiError(res.status, `Inventory request failed (${res.status})`);
    const data = (await res.json()) as T;
    req.done("ok");
    return data;
  } catch (err) {
    req.done(isAbortError(err) ? "aborted" : "error");
    throw err;
  }
}

export function fetchInventoryPage(params: InventoryPageParams, options?: RequestOptions) {
  return getJson<InventoryPageResponse>(inventoryPageUrl(params), options);
}

export function fetchInventoryFacets(filters: InventoryFilters, options?: RequestOptions) {
  return getJson<InventoryFacetsResponse>(inventoryFacetsUrl(filters), options);
}
