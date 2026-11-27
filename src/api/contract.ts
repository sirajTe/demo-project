export type Category =
  | "Electrical"
  | "Plumbing"
  | "Tools"
  | "Fasteners"
  | "Safety"
  | "Paint"
  | "Garden"
  | "Lumber";

export const CATEGORIES: Category[] = [
  "Electrical",
  "Plumbing",
  "Tools",
  "Fasteners",
  "Safety",
  "Paint",
  "Garden",
  "Lumber",
];

export type Availability = "in_stock" | "low_stock" | "out_of_stock" | "backorder";

export const AVAILABILITIES: Availability[] = ["in_stock", "low_stock", "out_of_stock", "backorder"];

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  out_of_stock: "Out of stock",
  backorder: "Backorder",
};

export interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  category: Category;
  availability: Availability;
  quantity: number;
  price: number;
  warehouse: string;
  updatedAt: string;
}

export type SortKey = "name" | "sku" | "category" | "quantity" | "price" | "updatedAt";
export type SortDirection = "asc" | "desc";

export interface InventoryFilters {
  q: string;
  category: Category | "all";
  availability: Availability | "all";
}

export interface InventoryPageParams extends InventoryFilters {
  sort: SortKey;
  dir: SortDirection;
  page: number;
  pageSize: number;
}

export interface InventoryPageResponse {
  query: InventoryPageParams;
  items: InventoryItem[];
  total: number;
  pageCount: number;
}

export interface InventoryTotals {
  skus: number;
  units: number;
  inventoryValue: number;
  lowStock: number;
  outOfStock: number;
}

export interface InventoryFacetsResponse {
  query: InventoryFilters;
  // counts ignore the category filter so the dropdown can show all of them
  categoryCounts: Record<Category | "all", number>;
  totals: InventoryTotals;
}

export const API_BASE = "/api/inventory";

const SORT_KEYS: SortKey[] = ["name", "sku", "category", "quantity", "price", "updatedAt"];

export function inventoryPageUrl(params: InventoryPageParams) {
  const search = new URLSearchParams({
    q: params.q,
    category: params.category,
    availability: params.availability,
    sort: params.sort,
    dir: params.dir,
    page: String(params.page),
    pageSize: String(params.pageSize),
  });
  return `${API_BASE}?${search}`;
}

export function inventoryFacetsUrl(filters: InventoryFilters) {
  const search = new URLSearchParams({
    q: filters.q,
    category: filters.category,
    availability: filters.availability,
  });
  return `${API_BASE}/facets?${search}`;
}

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function toInt(value: string | null, fallback: number, min: number, max: number) {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

export function parseFilters(search: URLSearchParams): InventoryFilters {
  return {
    q: search.get("q") ?? "",
    category: pick(search.get("category"), ["all", ...CATEGORIES], "all"),
    availability: pick(search.get("availability"), ["all", ...AVAILABILITIES], "all"),
  };
}

export function parsePageParams(search: URLSearchParams): InventoryPageParams {
  return {
    ...parseFilters(search),
    sort: pick(search.get("sort"), SORT_KEYS, "name"),
    dir: pick(search.get("dir"), ["asc", "desc"], "asc"),
    page: toInt(search.get("page"), 1, 1, 10_000),
    pageSize: toInt(search.get("pageSize"), 50, 10, 100),
  };
}
