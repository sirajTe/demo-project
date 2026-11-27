import type { SortKey, SortState, UserFilters } from "../data/userQueries";

export const PAGE_SIZE = 50;

export interface DashboardState {
  filters: UserFilters;
  sort: SortState;
  page: number;
}

export type DashboardAction =
  | { type: "setQuery"; query: string }
  | { type: "setStatus"; status: UserFilters["status"] }
  | { type: "setPlan"; plan: UserFilters["plan"] }
  | { type: "toggleSort"; key: SortKey }
  | { type: "setPage"; page: number };

export const initialDashboardState: DashboardState = {
  filters: { query: "", status: "all", plan: "all" },
  sort: { key: "name", direction: "asc" },
  page: 1,
};

export function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case "setQuery":
      return { ...state, filters: { ...state.filters, query: action.query }, page: 1 };
    case "setStatus":
      return { ...state, filters: { ...state.filters, status: action.status }, page: 1 };
    case "setPlan":
      return { ...state, filters: { ...state.filters, plan: action.plan }, page: 1 };
    case "toggleSort": {
      const direction =
        state.sort.key === action.key && state.sort.direction === "asc" ? "desc" : "asc";
      return { ...state, sort: { key: action.key, direction }, page: 1 };
    }
    case "setPage":
      return { ...state, page: action.page };
  }
}
