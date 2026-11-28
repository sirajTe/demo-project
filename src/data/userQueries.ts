import { REFERENCE_DATE, USER_STATUSES, type User, type UserPlan, type UserStatus } from "./users";

export interface UserFilters {
  query: string;
  status: UserStatus | "all";
  plan: UserPlan | "all";
}

export type SortKey = "name" | "email" | "status" | "plan" | "signupDate" | "monthlySpend";

export interface SortState {
  key: SortKey;
  direction: "asc" | "desc";
}

export type StatusCounts = Record<UserStatus | "all", number>;

export interface UserSummary {
  totalUsers: number;
  activeUsers: number;
  newThisMonth: number;
  monthlyRevenue: number;
  averageSpend: number;
}

// Lowercase and strip accents so "jose" matches "José".
export function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
<<<<<<< HEAD
const searchCache=new WeakMap<User,string>()
=======
const searchCache=new WeakMap()
>>>>>>> 306ee61b907a3e270b01acdffcb689af49eaf054
// Every whitespace-separated term must appear in the name, email or status.
export function matchesQuery(user: User, query: string): boolean {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
<<<<<<< HEAD
 const text=searchCache.get(user)??normalizeText(`${user.name}\n${user.email}\n${user.status}`)
 searchCache.set(user,text)

  return terms.every((term) =>
=======
const text=searchCache.get(user)??normalizeText(`${user.name}\n${user.email}\n${user.status}`)
searchCache.set(user,text)
return terms.every((term) =>
>>>>>>> 306ee61b907a3e270b01acdffcb689af49eaf054
   text.includes(term))
}

export function filterUsers(users: User[], filters: UserFilters): User[] {
  return users.filter(
    (user) =>
      matchesQuery(user, filters.query) &&
      (filters.status === "all" || user.status === filters.status) &&
      (filters.plan === "all" || user.plan === filters.plan),
  );
}

function compareUsers(a: User, b: User, key: SortKey): number {
  switch (key) {
    case "signupDate":
      return new Date(a.signupDate).getTime() - new Date(b.signupDate).getTime();
    case "monthlySpend":
      return a.monthlySpend - b.monthlySpend;
    default:
      return a[key].localeCompare(b[key]);
  }
}

export function sortUsers(users: User[], sort: SortState): User[] {
  const direction = sort.direction === "asc" ? 1 : -1;
  return [...users].sort((a, b) => compareUsers(a, b, sort.key) * direction || a.id - b.id);
}

// Counts per status for the current search and plan, ignoring the status filter itself.
export function getStatusCounts(users: User[], filters: UserFilters): StatusCounts {
  const counts = { all: filterUsers(users, { ...filters, status: "all" }).length } as StatusCounts;
  for (const status of USER_STATUSES) {
    counts[status] = filterUsers(users, { ...filters, status }).length;
  }
  return counts;
}

export function getSummary(users: User[]): UserSummary {
  const monthStart = REFERENCE_DATE.slice(0, 7);
  const paying = users.filter((user) => user.monthlySpend > 0);
  const monthlyRevenue = paying.reduce((total, user) => total + user.monthlySpend, 0);

  return {
    totalUsers: users.length,
    activeUsers: users.filter((user) => user.status === "active").length,
    newThisMonth: users.filter((user) => user.signupDate.startsWith(monthStart)).length,
    monthlyRevenue,
    averageSpend: paying.length ? Math.round(monthlyRevenue / paying.length) : 0,
  };
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  return items.slice((page - 1) * pageSize, page * pageSize);
}
