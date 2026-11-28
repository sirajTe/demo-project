import type { UserStatus } from "../../data/users";

const STATUS_STYLES: Record<UserStatus, string> = {
  active: "bg-green-100 text-green-800",
  inactive: "bg-slate-100 text-slate-600",
  pending: "bg-yellow-100 text-yellow-800",
  suspended: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status }: { status: UserStatus }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[0.8rem] capitalize ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
