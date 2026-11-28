import { afterEach, describe, expect, it, vi } from "vitest";
import { installControlledApi, installInstantApi } from "../test/mockApi";
import type { InventoryPageParams } from "./contract";
import { fetchInventoryPage } from "./inventoryClient";

// expected cache lifetime for repeat queries
const CACHE_TTL_MS = 30_000;

const params: InventoryPageParams = {
  q: "steel",
  category: "all",
  availability: "all",
  sort: "name",
  dir: "asc",
  page: 1,
  pageSize: 50,
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("in-flight deduplication", () => {
  it("shares one network request between identical concurrent calls", async () => {
    const { fetchMock, requests } = installControlledApi();
    const a = fetchInventoryPage(params);
    const b = fetchInventoryPage(params);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    requests[0].respond();
    const [ra, rb] = await Promise.all([a, b]);
    expect(ra.query.q).toBe("steel");
    expect(rb).toBe(ra);
  });
});

describe("response cache", () => {
  it("serves repeat queries from cache until the TTL expires", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const fetchMock = installInstantApi();

    await fetchInventoryPage(params);
    await fetchInventoryPage(params);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(CACHE_TTL_MS + 1);
    await fetchInventoryPage(params);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("uses every query parameter in the cache key", async () => {
    const fetchMock = installInstantApi();
    await fetchInventoryPage(params);
    await fetchInventoryPage({ ...params, page: 2 });
    await fetchInventoryPage({ ...params, sort: "price" });
    await fetchInventoryPage({ ...params, dir: "desc" });
    await fetchInventoryPage({ ...params, category: "Tools" });
    await fetchInventoryPage({ ...params, availability: "low_stock" });
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  it("refresh bypasses the cache", async () => {
    const fetchMock = installInstantApi();
    const refreshOptions = { signal: undefined, refresh: true };
    await fetchInventoryPage(params);
    await fetchInventoryPage(params, refreshOptions);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not cache errors", async () => {
    const fetchMock = installInstantApi();
    const failing = { ...params, q: "fail" };
    await expect(fetchInventoryPage(failing)).rejects.toThrow("503");
    await expect(fetchInventoryPage(failing)).rejects.toThrow("503");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
