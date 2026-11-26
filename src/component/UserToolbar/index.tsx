import type { StatusCounts, UserFilters } from "../../data/userQueries";
import { USER_PLANS, USER_STATUSES } from "../../data/users";
import { useRenderCount } from "../../perf/metrics";

interface UserToolbarProps {
  filters: UserFilters;
  statusCounts: StatusCounts;
  onQueryChange: (query: string) => void;
  onStatusChange: (status: UserFilters["status"]) => void;
  onPlanChange: (plan: UserFilters["plan"]) => void;
}

const STATUS_OPTIONS: UserFilters["status"][] = ["all", ...USER_STATUSES];

export default function UserToolbar({
  filters,
  statusCounts,
  onQueryChange,
  onStatusChange,
  onPlanChange,
}: UserToolbarProps) {
  useRenderCount("UserToolbar");

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
      <input
        type="search"
        className="flex-[1_1_260px] rounded-md border border-line px-3 py-2"
        placeholder="Search by name, email or status"
        aria-label="Search users"
        value={filters.query}
        onChange={(event) => onQueryChange(event.target.value)}
      />

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
        {STATUS_OPTIONS.map((status) => (
          <button
            key={status}
            type="button"
            className="rounded-full border border-line bg-white px-2.5 py-1 capitalize aria-pressed:border-accent aria-pressed:bg-blue-50 aria-pressed:text-accent"
            aria-pressed={filters.status === status}
            onClick={() => onStatusChange(status)}
          >
            {status} <span className="text-[0.8em] text-muted">{statusCounts[status].toLocaleString()}</span>
          </button>
        ))}
      </div>

      <label className="flex items-center gap-1.5 text-muted">
        Plan
        <select
          className="rounded-md border border-line bg-white p-1.5 text-ink capitalize"
          value={filters.plan}
          onChange={(event) => onPlanChange(event.target.value as UserFilters["plan"])}
        >
          <option value="all">All plans</option>
          {USER_PLANS.map((plan) => (
            <option key={plan} value={plan}>
              {plan}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
