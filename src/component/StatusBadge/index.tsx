import type { UserStatus } from "../../data/users";

export default function StatusBadge({ status }: { status: UserStatus }) {
  return <span className={`status-badge status-badge--${status}`}>{status}</span>;
}
