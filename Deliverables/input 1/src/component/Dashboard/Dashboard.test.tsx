import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Dashboard from ".";

function bodyRows() {
  return within(screen.getByRole("table")).getAllByRole("row").slice(1);
}

describe("Dashboard", () => {
  it("loads all 15,000 users and shows the first page", () => {
    render(<Dashboard />);
    expect(screen.getByText("15,000 users loaded")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1–50 of 15,000 users");
    expect(bodyRows()).toHaveLength(50);
  });

  it("searches by name and email", async () => {
    render(<Dashboard />);
    await userEvent.type(screen.getByRole("searchbox"), "sarah@example.com");
    expect(screen.getByRole("status")).toHaveTextContent("of 1 users");
    expect(bodyRows()[0]).toHaveTextContent("Sarah Johnson");
  });

  it("filters by status and keeps the summary cards unchanged", async () => {
    render(<Dashboard />);
    const totalCard = screen.getByText("Total users").closest("article")!;
    await userEvent.click(screen.getByRole("button", { name: /^suspended/ }));
    for (const row of bodyRows()) expect(row).toHaveTextContent("suspended");
    expect(totalCard).toHaveTextContent("15,000");
  });

  it("sorts when a column header is clicked", async () => {
    render(<Dashboard />);
    await userEvent.click(screen.getByRole("button", { name: /Monthly spend/ }));
    expect(bodyRows()[0]).toHaveTextContent("$0");
    await userEvent.click(screen.getByRole("button", { name: /Monthly spend/ }));
    expect(screen.getByRole("columnheader", { name: /Monthly spend/ })).toHaveAttribute("aria-sort", "descending");
    expect(bodyRows()[0]).not.toHaveTextContent("$0");
  });
});
