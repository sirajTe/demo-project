import { describe, expect, it } from "vitest";
import { USER_COUNT, USER_PLANS, USER_STATUSES, USERS, generateUsers } from "./users";

describe("user dataset", () => {
  it("contains 15,000 users", () => {
    expect(USER_COUNT).toBe(15_000);
    expect(USERS).toHaveLength(15_000);
  });

  it("is identical every time it is generated", () => {
    expect(generateUsers()).toEqual(USERS);
  });

  it("starts with the sample users", () => {
    expect(USERS.slice(0, 3).map(({ name, email }) => ({ name, email }))).toEqual([
      { name: "John Smith", email: "john@example.com" },
      { name: "Sarah Johnson", email: "sarah@example.com" },
      { name: "Michael Brown", email: "michael@example.com" },
    ]);
  });

  it("has unique ids and emails", () => {
    expect(new Set(USERS.map((u) => u.id)).size).toBe(USERS.length);
    expect(new Set(USERS.map((u) => u.email)).size).toBe(USERS.length);
  });

  it("uses valid field values", () => {
    for (const user of USERS) {
      expect(USER_STATUSES).toContain(user.status);
      expect(USER_PLANS).toContain(user.plan);
      expect(user.email).toMatch(/^[a-z0-9.]+@example\.com$/);
      expect(user.signupDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (user.plan === "free") expect(user.monthlySpend).toBe(0);
    }
  });
});
