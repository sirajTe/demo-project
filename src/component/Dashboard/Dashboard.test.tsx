import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { vi } from "vitest";
import Dashboard from ".";
import { filterInventory } from "../../../server/inventoryQuery";
import { installControlledApi, installInstantApi, type PendingRequest } from "../../test/mockApi";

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

  it("clears the error once a later request succeeds", async () => {
    installInstantApi();
    render(<Dashboard />);
    await waitForRange("of 10,000 items");

    await userEvent.type(screen.getByRole("searchbox"), "fail");
    expect(await screen.findByRole("alert")).toHaveTextContent("503");
    await userEvent.clear(screen.getByRole("searchbox"));
    await waitForRange("of 10,000 items");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("Dashboard request coordination", () => {
  const pending = (requests: PendingRequest[], q: string) =>
    requests.filter((r) => new URL(r.url, "http://localhost").searchParams.get("q") === q);

  async function respond(requests: PendingRequest[], q: string) {
    await act(async () => {
      for (const r of pending(requests, q)) if (!r.aborted) r.respond();
    });
  }

  async function renderLoaded() {
    const api = installControlledApi();
    render(<Dashboard />);
    // toolbar + summary cards ask for the same facets: one shared request
    expect(api.requests.filter((r) => r.url.includes("/facets"))).toHaveLength(1);
    await respond(api.requests, "");
    await waitForRange("of 10,000 items");
    return api;
  }

  it("never lets an older response overwrite a newer one", async () => {
    const { requests } = await renderLoaded();
    const search = screen.getByRole("searchbox");

    fireEvent.change(search, { target: { value: "b" } });
    fireEvent.change(search, { target: { value: "brass" } });

    // the newer query answers first, then the older one tries to answer late 
    await respond(requests, "brass");
    await respond(requests, "b");

    const expected = filterInventory({ q: "brass", category: "all", availability: "all" }).length;
    await waitForRange(`of ${expected.toLocaleString()} items`);
    const table = screen.getByRole("table");
    expect(table.dataset.resultKey).toBe(table.dataset.requestKey);
  });

  it("stays loading until the current request finishes, even if an older one fails", async () => {
    const { requests } = await renderLoaded();
    const search = screen.getByRole("searchbox");

    fireEvent.change(search, { target: { value: "c" } });
    fireEvent.change(search, { target: { value: "copper" } });
    await act(async () => {
      for (const r of pending(requests, "c")) r.fail();
    });

    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await respond(requests, "copper");
    await waitFor(() => expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "false"));
  });

  it("answers a repeated query from cache without a new request", async () => {
    const { requests } = await renderLoaded();
    const search = screen.getByRole("searchbox");

    fireEvent.change(search, { target: { value: "steel" } });
    await respond(requests, "steel");
    fireEvent.change(search, { target: { value: "" } });
    fireEvent.change(search, { target: { value: "steel" } });

    expect(pending(requests, "steel")).toHaveLength(2); // page + facets, first time only
    expect(pending(requests, "")).toHaveLength(2);
    await waitFor(() => expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "false"));
  });

  it("refresh fetches fresh data instead of using the cache", async () => {
    const { requests } = await renderLoaded();
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(pending(requests, "")).toHaveLength(4); // 2 initial + 2 refreshed
    await respond(requests, "");
    await waitForRange("of 10,000 items");
  });
});
