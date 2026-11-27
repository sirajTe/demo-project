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

const CELL = "border-b border-line px-4 py-2 text-left whitespace-nowrap";

export default function UserTable({ users, sort, onSort }: UserTableProps) {
  useRenderCount("UserTable");

  return (
    <table className="w-full border-collapse text-[0.9rem]">
      <thead>
        <tr>
          {COLUMNS.map((column) => (
            <th
              key={column.key}
              className={CELL}
              aria-sort={
                sort.key === column.key
                  ? sort.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : "none"
              }
            >
              <button type="button" className="font-semibold" onClick={() => onSort(column.key)}>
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
            <td colSpan={COLUMNS.length} className={`${CELL} text-center text-muted`}>
              No users match your filters.
            </td>
          </tr>
        ) : (
          users.map((user) => (
            <tr key={user.id}>
              <td className={CELL}>{user.name}</td>
              <td className={CELL}>{user.email}</td>
              <td className={CELL}>
                <StatusBadge status={user.status} />
              </td>
              <td className={`${CELL} capitalize`}>{user.plan}</td>
              <td className={CELL}>{user.signupDate}</td>
              <td className={`${CELL} text-right`}>${user.monthlySpend.toLocaleString()}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
