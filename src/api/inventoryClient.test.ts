import { afterEach, describe, expect, it, vi } from "vitest";
import { installControlledApi, installInstantApi } from "../test/mockApi";
import type { InventoryPageParams } from "./contract";
import { fetchInventoryPage } from "./inventoryClient";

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

  it("does not cache errors", async () => {
    const fetchMock = installInstantApi();
    const failing = { ...params, q: "fail" };
    await expect(fetchInventoryPage(failing)).rejects.toThrow("503");
    await expect(fetchInventoryPage(failing)).rejects.toThrow("503");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
