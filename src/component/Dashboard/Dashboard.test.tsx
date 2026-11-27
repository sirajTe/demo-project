import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { vi } from "vitest";
import Dashboard from ".";
import { filterInventory } from "../../../server/inventoryQuery";
import { installInstantApi } from "../../test/mockApi";

function bodyRows() {
  return within(screen.getByRole("table")).getAllByRole("row").slice(1);
}

async function waitForRange(text: string) {
  await waitFor(() => expect(screen.getByTestId("range")).toHaveTextContent(text));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Dashboard", () => {
  it("loads the first page of all 10,000 items", async () => {
    installInstantApi();
    render(<Dashboard />);
    await waitForRange("Showing 1–50 of 10,000 items");
    expect(bodyRows()).toHaveLength(50);
    await waitFor(() => expect(screen.getByText("Matching SKUs").closest("article")).toHaveTextContent("10,000"));
  });

  it("searches by name and SKU", async () => {
    installInstantApi();
    render(<Dashboard />);
    await waitForRange("of 10,000 items");

    await userEvent.type(screen.getByRole("searchbox"), "brass valve");
    const expected = filterInventory({ q: "brass valve", category: "all", availability: "all" }).length;
    await waitForRange(`of ${expected.toLocaleString()} items`);
    for (const row of bodyRows()) expect(row).toHaveTextContent(/Brass .*Valve/);
  });

  it("filters by category and availability", async () => {
    installInstantApi();
    render(<Dashboard />);
    await waitForRange("of 10,000 items");

    await userEvent.selectOptions(screen.getByRole("combobox"), "Tools");
    await userEvent.click(screen.getByRole("button", { name: "Low stock" }));
    const expected = filterInventory({ q: "", category: "Tools", availability: "low_stock" }).length;
    await waitForRange(`of ${expected.toLocaleString()} items`);
    for (const row of bodyRows()) {
      expect(row).toHaveTextContent("Tools");
      expect(row).toHaveTextContent("Low stock");
    }
  });

  it("sorts and paginates", async () => {
    installInstantApi();
    render(<Dashboard />);
    await waitForRange("Showing 1–50");

    await userEvent.click(screen.getByRole("button", { name: /Unit price/ }));
    await waitFor(() =>
      expect(screen.getByRole("columnheader", { name: /Unit price/ })).toHaveAttribute("aria-sort", "ascending"),
    );
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitForRange("Showing 51–100");
  });

  it("shows an error when the API fails", async () => {
    installInstantApi();
    render(<Dashboard />);
    await waitForRange("of 10,000 items");

    await userEvent.type(screen.getByRole("searchbox"), "fail");
    expect(await screen.findByRole("alert")).toHaveTextContent("503");
  });
});
