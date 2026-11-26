import { describe, expect, it } from "vitest";
import { dashboardReducer, initialDashboardState } from "./dashboardState";

describe("dashboardReducer", () => {
  it("resets to page 1 when filters change", () => {
    const onPage3 = { ...initialDashboardState, page: 3 };
    expect(dashboardReducer(onPage3, { type: "setQuery", query: "john" }).page).toBe(1);
    expect(dashboardReducer(onPage3, { type: "setStatus", status: "active" }).page).toBe(1);
    expect(dashboardReducer(onPage3, { type: "setPlan", plan: "pro" }).page).toBe(1);
  });

  it("toggles sort direction on the same column and resets it on a new one", () => {
    const desc = dashboardReducer(initialDashboardState, { type: "toggleSort", key: "name" });
    expect(desc.sort).toEqual({ key: "name", direction: "desc" });
    expect(dashboardReducer(desc, { type: "toggleSort", key: "name" }).sort.direction).toBe("asc");
    expect(dashboardReducer(desc, { type: "toggleSort", key: "email" }).sort).toEqual({
      key: "email",
      direction: "asc",
    });
  });
});
