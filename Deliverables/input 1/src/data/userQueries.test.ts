import { describe, expect, it } from "vitest";
import {
  filterUsers,
  getStatusCounts,
  getSummary,
  paginate,
  sortUsers,
  type UserFilters,
} from "./userQueries";
import { USERS, type User } from "./users";

const users: User[] = [
  { id: 1, name: "John Smith", email: "john@example.com", status: "active", plan: "pro", country: "US", signupDate: "2025-12-03", monthlySpend: 50 },
  { id: 2, name: "Sarah Johnson", email: "sarah@example.com", status: "pending", plan: "free", country: "GB", signupDate: "2024-05-10", monthlySpend: 0 },
  { id: 3, name: "Michael Brown", email: "michael@example.com", status: "inactive", plan: "enterprise", country: "CA", signupDate: "2023-01-20", monthlySpend: 900 },
  { id: 4, name: "José García", email: "jose.garcia4@example.com", status: "active", plan: "pro", country: "ES", signupDate: "2025-12-20", monthlySpend: 30 },
  { id: 5, name: "Emma Taylor", email: "emma.taylor5@example.com", status: "suspended", plan: "free", country: "AU", signupDate: "2022-07-01", monthlySpend: 0 },
];

const noFilters: UserFilters = { query: "", status: "all", plan: "all" };
const names = (list: User[]) => list.map((u) => u.name);

describe("searching", () => {
  it("returns everyone for an empty or blank query", () => {
    expect(filterUsers(users, noFilters)).toHaveLength(5);
    expect(filterUsers(users, { ...noFilters, query: "   " })).toHaveLength(5);
  });

  it("matches name, email and status case-insensitively", () => {
    expect(names(filterUsers(users, { ...noFilters, query: "SARAH" }))).toEqual(["Sarah Johnson"]);
    expect(names(filterUsers(users, { ...noFilters, query: "michael@" }))).toEqual(["Michael Brown"]);
    expect(names(filterUsers(users, { ...noFilters, query: "suspended" }))).toEqual(["Emma Taylor"]);
  });

  it("requires every term to match", () => {
    expect(names(filterUsers(users, { ...noFilters, query: "john active" }))).toEqual(["John Smith"]);
    expect(filterUsers(users, { ...noFilters, query: "michael pending" })).toEqual([]);
  });

  it("ignores accents", () => {
    expect(names(filterUsers(users, { ...noFilters, query: "jose garcia" }))).toEqual(["José García"]);
    expect(names(filterUsers(users, { ...noFilters, query: "García" }))).toEqual(["José García"]);
  });

  it("finds the sample users in the full dataset", () => {
    expect(filterUsers(USERS, { ...noFilters, query: "john@example.com" })).toHaveLength(1);
  });
});

describe("filtering", () => {
  it("filters by status and plan together", () => {
    expect(names(filterUsers(users, { ...noFilters, status: "active" }))).toEqual(["John Smith", "José García"]);
    expect(names(filterUsers(users, { ...noFilters, plan: "free" }))).toEqual(["Sarah Johnson", "Emma Taylor"]);
    expect(names(filterUsers(users, { query: "j", status: "active", plan: "pro" }))).toEqual(["John Smith", "José García"]);
  });

  it("counts users per status for the current search and plan", () => {
    expect(getStatusCounts(users, { ...noFilters, status: "pending" })).toEqual({
      all: 5, active: 2, inactive: 1, pending: 1, suspended: 1,
    });
    expect(getStatusCounts(users, { ...noFilters, plan: "pro" })).toEqual({
      all: 2, active: 2, inactive: 0, pending: 0, suspended: 0,
    });
  });
});

describe("sorting", () => {
  it("sorts text columns both ways", () => {
    expect(names(sortUsers(users, { key: "name", direction: "asc" }))).toEqual([
      "Emma Taylor", "John Smith", "José García", "Michael Brown", "Sarah Johnson",
    ]);
    expect(names(sortUsers(users, { key: "name", direction: "desc" }))[0]).toBe("Sarah Johnson");
  });

  it("sorts dates and numbers", () => {
    expect(sortUsers(users, { key: "signupDate", direction: "desc" }).map((u) => u.id)).toEqual([4, 1, 2, 3, 5]);
    expect(sortUsers(users, { key: "monthlySpend", direction: "asc" }).map((u) => u.id)).toEqual([2, 5, 4, 1, 3]);
  });

  it("does not mutate the input", () => {
    const copy = [...users];
    sortUsers(users, { key: "name", direction: "desc" });
    expect(users).toEqual(copy);
  });
});

describe("summary", () => {
  it("calculates the card values", () => {
    expect(getSummary(users)).toEqual({
      totalUsers: 5,
      activeUsers: 2,
      newThisMonth: 2,
      monthlyRevenue: 980,
      averageSpend: 327,
    });
  });

  it("handles an empty list", () => {
    expect(getSummary([])).toEqual({
      totalUsers: 0, activeUsers: 0, newThisMonth: 0, monthlyRevenue: 0, averageSpend: 0,
    });
  });
});

describe("pagination", () => {
  it("returns the requested page", () => {
    expect(paginate([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
    expect(paginate([1, 2, 3], 3, 2)).toEqual([]);
  });
});
