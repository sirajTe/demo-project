import { describe, expect, it } from "vitest";
import { dashboardReducer, initialDashboardState } from "./dashboardState";

describe("dashboardReducer", () => {
  it("resets to page 1 when filters or sort change", () => {
    const onPage3 = { ...initialDashboardState, page: 3 };
    expect(dashboardReducer(onPage3, { type: "setQuery", q: "steel" })).toMatchObject({ page: 1, filters: { q: "steel" } });
    expect(dashboardReducer(onPage3, { type: "setCategory", category: "Tools" }).page).toBe(1);
    expect(dashboardReducer(onPage3, { type: "setAvailability", availability: "backorder" }).page).toBe(1);
    expect(dashboardReducer(onPage3, { type: "toggleSort", key: "price" }).page).toBe(1);
  });

  it("toggles sort direction on the same column", () => {
    const once = dashboardReducer(initialDashboardState, { type: "toggleSort", key: "name" });
    expect(once.sort).toEqual({ key: "name", dir: "desc" });
    expect(dashboardReducer(once, { type: "toggleSort", key: "price" }).sort).toEqual({ key: "price", dir: "asc" });
  });

  it("keeps the view and bumps the refresh token on refresh", () => {
    const state = { ...initialDashboardState, page: 4 };
    const refreshed = dashboardReducer(state, { type: "refresh" });
    expect(refreshed).toEqual({ ...state, refreshToken: 1 });
  });
});
