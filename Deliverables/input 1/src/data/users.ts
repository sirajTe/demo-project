export type UserStatus = "active" | "inactive" | "pending" | "suspended";
export type UserPlan = "free" | "pro" | "enterprise";

export interface User {
  id: number;
  name: string;
  email: string;
  status: UserStatus;
  plan: UserPlan;
  country: string;
  signupDate: string;
  monthlySpend: number;
}

export const USER_COUNT = 15_000;
export const DATA_SEED = 20240611;
// Fixed "today" so date-based summaries never drift between runs.
export const REFERENCE_DATE = "2025-12-31";

export const USER_STATUSES: UserStatus[] = ["active", "inactive", "pending", "suspended"];
export const USER_PLANS: UserPlan[] = ["free", "pro", "enterprise"];

const SEED_USERS: Pick<User, "name" | "email">[] = [
  { name: "John Smith", email: "john@example.com" },
  { name: "Sarah Johnson", email: "sarah@example.com" },
  { name: "Michael Brown", email: "michael@example.com" },
];

const FIRST_NAMES = [
  "John", "Sarah", "Michael", "Emily", "David", "Laura", "James", "Anna",
  "Robert", "Olivia", "Daniel", "Sophia", "Thomas", "Grace", "Peter", "Chloe",
  "Mark", "Hannah", "Paul", "Lucy", "Andrew", "Emma", "Steven", "Mia",
  "José", "Zoë", "Renée", "Chloé", "André", "Inés",
];

const LAST_NAMES = [
  "Smith", "Johnson", "Brown", "Taylor", "Wilson", "Davies", "Evans", "Thomas",
  "Roberts", "Walker", "Wright", "Hall", "Green", "Clarke", "Hughes", "Lewis",
  "Martin", "Cooper", "Ward", "Turner", "Parker", "Morris", "King", "Baker",
  "García", "Müller", "Gómez", "Lefèvre",
];

const COUNTRIES = ["US", "GB", "CA", "AU", "DE", "FR", "IN", "NL", "SE", "IE"];

const PLAN_SPEND: Record<UserPlan, [number, number]> = {
  free: [0, 0],
  pro: [19, 99],
  enterprise: [250, 2000],
};

// mulberry32: tiny seeded PRNG so the dataset is identical on every start.
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(random: () => number, items: T[]): T {
  return items[Math.floor(random() * items.length)];
}

function pickStatus(random: () => number): UserStatus {
  const roll = random();
  if (roll < 0.6) return "active";
  if (roll < 0.8) return "inactive";
  if (roll < 0.92) return "pending";
  return "suspended";
}

function pickPlan(random: () => number): UserPlan {
  const roll = random();
  if (roll < 0.55) return "free";
  if (roll < 0.9) return "pro";
  return "enterprise";
}

function toEmail(first: string, last: string, id: number) {
  return `${first}.${last}${id}@example.com`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function generateUsers(count = USER_COUNT, seed = DATA_SEED): User[] {
  const random = createRandom(seed);
  const start = Date.UTC(2022, 0, 1);
  const end = Date.UTC(2025, 11, 31);
  const users: User[] = [];

  for (let i = 0; i < count; i++) {
    const seeded = SEED_USERS[i];
    const first = pick(random, FIRST_NAMES);
    const last = pick(random, LAST_NAMES);
    const plan = pickPlan(random);
    const [minSpend, maxSpend] = PLAN_SPEND[plan];
    const signup = new Date(start + Math.floor(random() * (end - start)));

    users.push({
      id: i + 1,
      name: seeded?.name ?? `${first} ${last}`,
      email: seeded?.email ?? toEmail(first, last, i + 1),
      status: pickStatus(random),
      plan,
      country: pick(random, COUNTRIES),
      signupDate: signup.toISOString().slice(0, 10),
      monthlySpend: Math.round(minSpend + random() * (maxSpend - minSpend)),
    });
  }

  return users;
}

export const USERS = generateUsers();
