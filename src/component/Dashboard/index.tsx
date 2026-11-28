import { useReducer,useMemo } from "react";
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

  const summary = useMemo(()=>timed("summary", () => getSummary(USERS)),[]);
  const statusCounts = useMemo(()=>timed("statusCounts", () => getStatusCounts(USERS, filters)),[filters]);
  const sorted = useMemo(()=>timed("sort", () => sortUsers(USERS, sort)),[sort]);
<<<<<<< HEAD
  const sortedUsers = useMemo(()=>timed("filter", () => filterUsers(sorted, filters)),[sorted,filters]);
=======
  const sortedUsers = useMemo(()=>timed("filter", () => filterUsers(sorted, filters)),[filters]);
>>>>>>> 306ee61b907a3e270b01acdffcb689af49eaf054
  const pageUsers = useMemo(()=>paginate(sortedUsers, page, PAGE_SIZE),[sortedUsers,page]);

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
