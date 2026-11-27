import { describe, expect, it } from "vitest";
import { inventoryFacetsUrl, inventoryPageUrl, parsePageParams, type InventoryPageParams } from "../src/api/contract.ts";
import { generateInventory, INVENTORY } from "./inventoryData.ts";
import { filterInventory, getFacets, queryInventory, responseDelayMs } from "./inventoryQuery.ts";

const baseParams: InventoryPageParams = {
  q: "",
  category: "all",
  availability: "all",
  sort: "name",
  dir: "asc",
  page: 1,
  pageSize: 50,
};

describe("inventory data", () => {
  it("is 10,000 deterministic items", () => {
    expect(INVENTORY).toHaveLength(10_000);
    expect(generateInventory(50)).toEqual(generateInventory(50));
    expect(new Set(INVENTORY.map((item) => item.sku)).size).toBe(10_000);
  });
});

describe("queryInventory", () => {
  it("echoes the query and paginates", () => {
    const result = queryInventory({ ...baseParams, page: 2 });
    expect(result.query.page).toBe(2);
    expect(result.items).toHaveLength(50);
    expect(result.total).toBe(10_000);
    expect(result.pageCount).toBe(200);
  });

  it("requires every search term and applies filters", () => {
    const result = queryInventory({ ...baseParams, q: "steel hammer", category: "Tools", pageSize: 100 });
    expect(result.total).toBeGreaterThan(0);
    for (const item of result.items) {
      expect(item.name).toMatch(/Steel .*Hammer/);
      expect(item.category).toBe("Tools");
    }
  });

  it("sorts numbers and text in both directions", () => {
    const asc = queryInventory({ ...baseParams, sort: "price", dir: "asc" }).items.map((i) => i.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = queryInventory({ ...baseParams, sort: "sku", dir: "desc" }).items.map((i) => i.sku);
    expect(desc).toEqual([...desc].sort((a, b) => b.localeCompare(a)));
  });
});

describe("getFacets", () => {
  it("counts categories ignoring the category filter", () => {
    const facets = getFacets({ q: "brass", category: "Paint", availability: "all" });
    const brass = filterInventory({ q: "brass", category: "all", availability: "all" });
    expect(facets.categoryCounts.all).toBe(brass.length);
    expect(facets.categoryCounts.Paint).toBe(brass.filter((i) => i.category === "Paint").length);
    expect(facets.totals.skus).toBe(facets.categoryCounts.Paint);
  });
});

describe("contract", () => {
  it("round-trips page params through the URL", () => {
    const params: InventoryPageParams = { ...baseParams, q: "steel valve", category: "Plumbing", page: 3 };
    const url = new URL(inventoryPageUrl(params), "http://localhost");
    expect(parsePageParams(url.searchParams)).toEqual(params);
  });
});

describe("responseDelayMs", () => {
  it("answers longer searches faster, so typing produces out-of-order responses", () => {
    const delays = ["s", "st", "ste", "stee", "steel"].map((q) =>
      responseDelayMs(inventoryPageUrl({ ...baseParams, q }), q),
    );
    for (let i = 1; i < delays.length; i++) expect(delays[i]).toBeLessThan(delays[i - 1]);
  });

  it("is deterministic and scalable", () => {
    const url = inventoryFacetsUrl({ q: "", category: "all", availability: "all" });
    expect(responseDelayMs(url, "")).toBe(responseDelayMs(url, ""));
    expect(responseDelayMs(url, "", 0)).toBe(0);
  });
});
