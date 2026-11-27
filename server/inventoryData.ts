import { CATEGORIES, type Availability, type Category, type InventoryItem } from "../src/api/contract.ts";

export const INVENTORY_SIZE = 10_000;
export const DATA_SEED = 20251127;

const PRODUCTS: Record<Category, string[]> = {
  Electrical: ["Junction Box", "Cable Reel", "Wall Socket", "Circuit Breaker", "Conduit Pipe", "Light Switch"],
  Plumbing: ["Ball Valve", "Pipe Elbow", "Drain Trap", "Faucet Cartridge", "Compression Fitting", "Water Hose"],
  Tools: ["Claw Hammer", "Socket Set", "Utility Knife", "Torque Wrench", "Hand Saw", "Screwdriver Kit"],
  Fasteners: ["Hex Bolt", "Wood Screw", "Wall Anchor", "Lock Washer", "Rivet Pack", "Threaded Rod"],
  Safety: ["Safety Goggles", "Work Gloves", "Hard Hat", "Ear Defenders", "Hi-Vis Vest", "Dust Mask"],
  Paint: ["Paint Roller", "Masking Tape", "Primer Tin", "Brush Set", "Paint Tray", "Wood Stain"],
  Garden: ["Garden Hose", "Pruning Shears", "Planter Box", "Leaf Rake", "Sprinkler Head", "Wheelbarrow"],
  Lumber: ["Pine Board", "Oak Plank", "Plywood Sheet", "Dowel Rod", "Fence Post", "Deck Joist"],
};

const MATERIALS = ["Steel", "Brass", "Copper", "Aluminium", "Nylon", "Rubber", "PVC", "Cedar", "Ceramic", "Carbon"];
const GRADES = ["Heavy-Duty", "Compact", "Industrial", "Premium", "Standard", "Galvanised", "Weatherproof", "Precision"];
const WAREHOUSES = ["North", "South", "East", "West", "Central"];

// mulberry32 - seeded so the data is the same every run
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

function pick<T>(random: () => number, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)];
}

function pickAvailability(random: () => number): Availability {
  const roll = random();
  if (roll < 0.62) return "in_stock";
  if (roll < 0.8) return "low_stock";
  if (roll < 0.92) return "out_of_stock";
  return "backorder";
}

function quantityFor(availability: Availability, random: () => number) {
  if (availability === "in_stock") return 10 + Math.floor(random() * 491);
  if (availability === "low_stock") return 1 + Math.floor(random() * 9);
  return 0;
}

export function generateInventory(count = INVENTORY_SIZE, seed = DATA_SEED): InventoryItem[] {
  const random = createRandom(seed);
  const start = Date.UTC(2025, 0, 1);
  const end = Date.UTC(2025, 10, 26);
  const items: InventoryItem[] = [];

  for (let i = 0; i < count; i++) {
    const id = i + 1;
    const category = pick(random, CATEGORIES);
    const availability = pickAvailability(random);
    items.push({
      id,
      sku: `${category.slice(0, 3).toUpperCase()}-${String(id).padStart(5, "0")}`,
      name: `${pick(random, GRADES)} ${pick(random, MATERIALS)} ${pick(random, PRODUCTS[category])}`,
      category,
      availability,
      quantity: quantityFor(availability, random),
      price: Math.round((2 + random() * 398) * 100) / 100,
      warehouse: pick(random, WAREHOUSES),
      updatedAt: new Date(start + Math.floor(random() * (end - start))).toISOString().slice(0, 10),
    });
  }

  return items;
}

export const INVENTORY = generateInventory();
