import type { InventoryFilters, SortDirection, SortKey } from "../api/contract";

export const PAGE_SIZE = 50;

export interface DashboardState {
  filters: InventoryFilters;
  sort: { key: SortKey; dir: SortDirection };
  page: number;
  refreshToken: number;
}

export type DashboardAction =
  | { type: "setQuery"; q: string }
  | { type: "setCategory"; category: InventoryFilters["category"] }
  | { type: "setAvailability"; availability: InventoryFilters["availability"] }
  | { type: "toggleSort"; key: SortKey }
  | { type: "setPage"; page: number }
  | { type: "refresh" };

export const initialDashboardState: DashboardState = {
  filters: { q: "", category: "all", availability: "all" },
  sort: { key: "name", dir: "asc" },
  page: 1,
  refreshToken: 0,
};

export function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case "setQuery":
      return { ...state, filters: { ...state.filters, q: action.q }, page: 1 };
    case "setCategory":
      return { ...state, filters: { ...state.filters, category: action.category }, page: 1 };
    case "setAvailability":
      return { ...state, filters: { ...state.filters, availability: action.availability }, page: 1 };
    case "toggleSort": {
      const dir = state.sort.key === action.key && state.sort.dir === "asc" ? "desc" : "asc";
      return { ...state, sort: { key: action.key, dir }, page: 1 };
    }
    case "setPage":
      return { ...state, page: action.page };
    case "refresh":
      return { ...state, refreshToken: state.refreshToken + 1 };
  }
}
