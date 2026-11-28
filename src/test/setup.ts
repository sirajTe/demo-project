import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import * as inventoryClient from "../api/inventoryClient";

// Reset the API client's response cache between tests, if the client has one.
const clearCache = (inventoryClient as Record<string, unknown>).clearInventoryCache;

afterEach(() => {
  cleanup();
  if (typeof clearCache === "function") clearCache();
});
