import { useReducer } from "react";
import {
  filterUsers,
  getStatusCounts,
  getSummary,
  paginate,
  sortUsers,
} from "../../data/userQueries";
import { USERS } from "../../data/users";
import { timed, useRenderCount } from "../../perf/metrics";
import { PAGE_SIZE, dashboardReducer, initialDashboardState } from "../../state/dashboardState";
import Pagination from "../Pagination";
import SummaryCards from "../SummaryCards";
import UserTable from "../UserTable";
import UserToolbar from "../UserToolbar";

export default function Dashboard() {
  useRenderCount("Dashboard");
  const [state, dispatch] = useReducer(dashboardReducer, initialDashboardState);
  const { filters, sort, page } = state;

  const summary = timed("summary", () => getSummary(USERS));
  const statusCounts = timed("statusCounts", () => getStatusCounts(USERS, filters));
  const filteredUsers = timed("filter", () => filterUsers(USERS, filters));
  const sortedUsers = timed("sort", () => sortUsers(filteredUsers, sort));
  const pageUsers = paginate(sortedUsers, page, PAGE_SIZE);

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6">
      <header className="mb-4 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-muted">{USERS.length.toLocaleString()} users loaded</p>
      </header>

      <SummaryCards summary={summary} />

      <section className="overflow-x-auto rounded-lg border border-line bg-white">
        <UserToolbar
          filters={filters}
          statusCounts={statusCounts}
          onQueryChange={(query) => dispatch({ type: "setQuery", query })}
          onStatusChange={(status) => dispatch({ type: "setStatus", status })}
          onPlanChange={(plan) => dispatch({ type: "setPlan", plan })}
        />
        <UserTable
          users={pageUsers}
          sort={sort}
          onSort={(key) => dispatch({ type: "toggleSort", key })}
        />
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={sortedUsers.length}
          onPageChange={(nextPage) => dispatch({ type: "setPage", page: nextPage })}
        />
      </section>
    </main>
  );
}
