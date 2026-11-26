import type { SortKey, SortState } from "../../data/userQueries";
import type { User } from "../../data/users";
import { useRenderCount } from "../../perf/metrics";
import StatusBadge from "../StatusBadge";

interface UserTableProps {
  users: User[];
  sort: SortState;
  onSort: (key: SortKey) => void;
}

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "status", label: "Status" },
  { key: "plan", label: "Plan" },
  { key: "signupDate", label: "Signed up" },
  { key: "monthlySpend", label: "Monthly spend" },
];

export default function UserTable({ users, sort, onSort }: UserTableProps) {
  useRenderCount("UserTable");

  return (
    <table className="user-table">
      <thead>
        <tr>
          {COLUMNS.map((column) => (
            <th
              key={column.key}
              aria-sort={
                sort.key === column.key
                  ? sort.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : "none"
              }
            >
              <button type="button" onClick={() => onSort(column.key)}>
                {column.label}
                {sort.key === column.key && (sort.direction === "asc" ? " ▲" : " ▼")}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {users.length === 0 ? (
          <tr>
            <td colSpan={COLUMNS.length} className="user-table__empty">
              No users match your filters.
            </td>
          </tr>
        ) : (
          users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>
                <StatusBadge status={user.status} />
              </td>
              <td className="user-table__plan">{user.plan}</td>
              <td>{user.signupDate}</td>
              <td className="user-table__number">${user.monthlySpend.toLocaleString()}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
