import { useMemo, useReducer } from "react";
import { inventoryPageUrl, type InventoryPageParams } from "../../api/contract";
import { useInventoryPage } from "../../hooks/useInventory";
import { PAGE_SIZE, dashboardReducer, initialDashboardState } from "../../state/dashboardState";
import InventoryTable from "../InventoryTable";
import InventoryToolbar from "../InventoryToolbar";
import Pagination from "../Pagination";
import SummaryCards from "../SummaryCards";

export default function Dashboard() {
  const [state, dispatch] = useReducer(dashboardReducer, initialDashboardState);
  const { filters, sort, page, refreshToken } = state;

  const params = useMemo<InventoryPageParams>(
    () => ({ ...filters, sort: sort.key, dir: sort.dir, page, pageSize: PAGE_SIZE }),
    [filters, sort, page],
  );
  const inventory = useInventoryPage(params, refreshToken);

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6">
      <header className="mb-4 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <p className="text-muted">Stock across 8 categories and 5 warehouses</p>
      </header>

      <SummaryCards filters={filters} refreshToken={refreshToken} />

      <section className="overflow-x-auto rounded-lg border border-line bg-white">
        <InventoryToolbar
          filters={filters}
          refreshToken={refreshToken}
          onQueryChange={(q) => dispatch({ type: "setQuery", q })}
          onCategoryChange={(category) => dispatch({ type: "setCategory", category })}
          onAvailabilityChange={(availability) => dispatch({ type: "setAvailability", availability })}
          onRefresh={() => dispatch({ type: "refresh" })}
        />
        <InventoryTable
          state={inventory}
          requestKey={inventoryPageUrl(params)}
          sort={sort}
          onSort={(key) => dispatch({ type: "toggleSort", key })}
        />
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={inventory.data?.total ?? 0}
          onPageChange={(nextPage) => dispatch({ type: "setPage", page: nextPage })}
        />
      </section>
    </main>
  );
}
