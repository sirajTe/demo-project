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
    <div className="toolbar">
      <input
        type="search"
        className="toolbar__search"
        placeholder="Search by name, email or status"
        aria-label="Search users"
        value={filters.query}
        onChange={(event) => onQueryChange(event.target.value)}
      />

      <div className="toolbar__statuses" role="group" aria-label="Filter by status">
        {STATUS_OPTIONS.map((status) => (
          <button
            key={status}
            type="button"
            className="chip"
            aria-pressed={filters.status === status}
            onClick={() => onStatusChange(status)}
          >
            {status} <span className="chip__count">{statusCounts[status].toLocaleString()}</span>
          </button>
        ))}
      </div>

      <label className="toolbar__plan">
        Plan
        <select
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
