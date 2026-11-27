import {
  CATEGORIES,
  type Category,
  type InventoryFacetsResponse,
  type InventoryFilters,
  type InventoryItem,
  type InventoryPageParams,
  type InventoryPageResponse,
  type SortKey,
} from "../src/api/contract.ts";
import { INVENTORY } from "./inventoryData.ts";

function normalize(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

const searchText = new Map(
  INVENTORY.map((item) => [item.id, normalize(`${item.name}\n${item.sku}\n${item.category}`)]),
);

function matches(item: InventoryItem, filters: InventoryFilters, terms: string[]) {
  if (filters.category !== "all" && item.category !== filters.category) return false;
  if (filters.availability !== "all" && item.availability !== filters.availability) return false;
  const text = searchText.get(item.id) ?? "";
  return terms.every((term) => text.includes(term));
}

export function filterInventory(filters: InventoryFilters, items = INVENTORY) {
  const terms = normalize(filters.q).split(/\s+/).filter(Boolean);
  return items.filter((item) => matches(item, filters, terms));
}

function compare(a: InventoryItem, b: InventoryItem, key: SortKey) {
  const left = a[key];
  const right = b[key];
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left).localeCompare(String(right));
}

export function queryInventory(params: InventoryPageParams): InventoryPageResponse {
  const dir = params.dir === "asc" ? 1 : -1;
  const sorted = filterInventory(params).sort((a, b) => compare(a, b, params.sort) * dir || a.id - b.id);
  const start = (params.page - 1) * params.pageSize;

  return {
    query: params,
    items: sorted.slice(start, start + params.pageSize),
    total: sorted.length,
    pageCount: Math.max(1, Math.ceil(sorted.length / params.pageSize)),
  };
}

export function getFacets(filters: InventoryFilters): InventoryFacetsResponse {
  const categoryCounts = { all: 0 } as Record<Category | "all", number>;
  for (const category of CATEGORIES) categoryCounts[category] = 0;
  for (const item of filterInventory({ ...filters, category: "all" })) {
    categoryCounts.all++;
    categoryCounts[item.category]++;
  }

  const matching = filterInventory(filters);
  return {
    query: filters,
    categoryCounts,
    totals: {
      skus: matching.length,
      units: matching.reduce((sum, item) => sum + item.quantity, 0),
      inventoryValue: Math.round(matching.reduce((sum, item) => sum + item.quantity * item.price, 0)),
      lowStock: matching.filter((item) => item.availability === "low_stock").length,
      outOfStock: matching.filter((item) => item.availability === "out_of_stock").length,
    },
  };
}

// searching for "fail" makes the api return a 503
export function isFailureQuery(q: string) {
  return q.trim().toLowerCase() === "fail";
}

function hash(value: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// Short searches are slow, long ones are fast, so typing a word gets responses back
// in reverse order. Same url always gets the same delay.
export function responseDelayMs(url: string, q: string, scale = 1) {
  const len = q.trim().length;
  const searchCost = len === 0 ? 220 : Math.max(120, 760 - len * 130);
  const facetsCost = url.includes("/facets") ? 90 : 0;
  return Math.round((searchCost + facetsCost + (hash(url) % 70)) * scale);
}
