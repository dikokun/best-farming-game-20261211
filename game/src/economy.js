// Farm economy: coins, seed and harvest inventory, market orders that pay a
// bonus for planning, and upgrades that open new land, tools and animals.
import { CROPS, CROP_KEYS } from "./crops.js";

export const SEASONS = [
  { name: "SPRING", icon: "🌸", sky: "#8fd0f2", sun: 1.0 },
  { name: "SUMMER", icon: "☀️", sky: "#7ec8f7", sun: 1.15 },
  { name: "AUTUMN", icon: "🍂", sky: "#f2c98f", sun: 0.92 },
  { name: "WINTER", icon: "❄️", sky: "#cfe4f2", sun: 0.8 },
];

export function newFarmState() {
  const seeds = {}, harvest = {};
  for (const key of CROP_KEYS) { seeds[key] = 0; harvest[key] = 0; }
  seeds.wheat = 8; seeds.carrot = 4; seeds.tomato = 2;
  return {
    coins: 120, energy: 100, day: 1, minuteOfDay: 7 * 60,
    seeds, harvest, produce: { egg: 0, milk: 0, cheese: 0, wool: 0, bacon: 0 },
    goods: {}, production: { bakery: null, dairy: null, jamKitchen: null, loom: null },
    level: 1, xp: 0, storageCap: 60,
    selectedSeed: "wheat",
    upgrades: { sprinkler: false, goldenHoe: false, boots: false, land: false, goat: false },
    orders: [], totalEarned: 0, totalHarvested: 0,
  };
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / 7) % 4];
}

const ORDER_NAMES = ["Innkeeper Rosa", "Baker Tomas", "Widow Fern", "Mayor Pell", "Chef Nadia", "Miller Bram"];
export function rollOrders(state) {
  const day = state.day;
  const picks = [
    CROP_KEYS[day % CROP_KEYS.length],
    CROP_KEYS[(day + 2) % CROP_KEYS.length],
    CROP_KEYS[(day + 4) % CROP_KEYS.length],
  ];
  state.orders = picks.map((crop, i) => {
    const qty = 2 + ((day + i * 2) % 4);
    return {
      who: ORDER_NAMES[(day + i * 2) % ORDER_NAMES.length],
      crop, qty,
      reward: Math.round(CROPS[crop].sellPrice * qty * 1.6),
      done: false,
    };
  });
}

export function harvestValue(state) {
  let total = 0;
  for (const key of CROP_KEYS) total += state.harvest[key] * CROPS[key].sellPrice;
  total += state.produce.egg * 9 + state.produce.milk * 22 + state.produce.cheese * 30
    + (state.produce.wool ?? 0) * 34 + (state.produce.bacon ?? 0) * 48;
  return total;
}

export function sellEverything(state) {
  const value = harvestValue(state);
  for (const key of CROP_KEYS) state.harvest[key] = 0;
  state.produce = { egg: 0, milk: 0, cheese: 0, wool: 0, bacon: 0 };
  state.coins += goodsValue(state);
  state.totalEarned += goodsValue(state);
  state.goods = {};
  state.coins += value;
  state.totalEarned += value;
  return value;
}

export function tryFillOrder(state, order) {
  if (order.done || state.harvest[order.crop] < order.qty) return false;
  state.harvest[order.crop] -= order.qty;
  order.done = true;
  state.coins += order.reward;
  state.totalEarned += order.reward;
  return true;
}

export const SHOP_ITEMS = [
  { id: "seed_wheat", icon: "🌾", name: "Wheat seeds ×5", price: 30,
    desc: "Fast, humble, always sells", apply: (s) => { s.seeds.wheat += 5; } },
  { id: "seed_carrot", icon: "🥕", name: "Carrot seeds ×5", price: 45,
    desc: "Three days to a sweet crunch", apply: (s) => { s.seeds.carrot += 5; } },
  { id: "seed_tomato", icon: "🍅", name: "Tomato seeds ×5", price: 70,
    desc: "The inn pays well for these", apply: (s) => { s.seeds.tomato += 5; } },
  { id: "seed_sunflower", icon: "🌻", name: "Sunflower seeds ×5", price: 100,
    desc: "Slow gold on a stalk", apply: (s) => { s.seeds.sunflower += 5; } },
  { id: "seed_pumpkin", icon: "🎃", name: "Pumpkin seeds ×5", price: 150,
    desc: "Six days, one fat payday", apply: (s) => { s.seeds.pumpkin += 5; } },
  { id: "sprinkler", icon: "💦", name: "Sprinkler", price: 220, once: "sprinkler",
    desc: "Waters every planted plot each dawn", apply: (s) => { s.upgrades.sprinkler = true; } },
  { id: "land", icon: "🗺️", name: "South field", price: 260, once: "land",
    desc: "Unlock the fenced row of six plots", apply: (s) => { s.upgrades.land = true; } },
  { id: "goldenHoe", icon: "✨", name: "Golden hoe", price: 300, once: "goldenHoe",
    desc: "Work three plots in one swing", apply: (s) => { s.upgrades.goldenHoe = true; } },
  { id: "boots", icon: "🥾", name: "Swift boots", price: 140, once: "boots",
    desc: "Run the rows 45% faster", apply: (s) => { s.upgrades.boots = true; } },
  { id: "goat", icon: "🐐", name: "Goat", price: 320, once: "goat",
    desc: "Goat cheese every morning", apply: (s) => { s.upgrades.goat = true; } },
  { id: "seed_corn", icon: "🌽", name: "Corn seeds ×5", price: 80,
    desc: "Tall gold for the bakery run", apply: (s) => { s.seeds.corn += 5; } },
  { id: "seed_strawberry", icon: "🍓", name: "Strawberry seeds ×5", price: 120,
    desc: "Jam kitchen pays a fortune", apply: (s) => { s.seeds.strawberry += 5; } },
  { id: "storage", icon: "🏚️", name: "Bigger barn", price: 200,
    desc: "Storage +40 for harvest and goods", apply: (s) => { s.storageCap += 40; } },
];

// ---- production buildings, levels and storage (the Farm Day content layer) --
export const RECIPES = {
  bakery: [
    { id: "bread", icon: "🍞", name: "Bread", needs: { wheat: 2 }, seconds: 18, price: 46, xp: 6 },
    { id: "pie", icon: "🥧", name: "Pumpkin pie", needs: { pumpkin: 1, wheat: 1 }, seconds: 40, price: 168, xp: 14 },
  ],
  dairy: [
    { id: "butter", icon: "🧈", name: "Butter", needs: { milk: 2 }, seconds: 22, price: 64, xp: 8 },
    { id: "cheeseWheel", icon: "🧀", name: "Cheese wheel", needs: { milk: 3 }, seconds: 45, price: 112, xp: 15 },
  ],
  jamKitchen: [
    { id: "jam", icon: "🍓", name: "Strawberry jam", needs: { strawberry: 2 }, seconds: 30, price: 196, xp: 16 },
    { id: "juice", icon: "🧃", name: "Tomato juice", needs: { tomato: 2 }, seconds: 24, price: 108, xp: 10 },
  ],
  loom: [
    { id: "sweater", icon: "🧶", name: "Wool sweater", needs: { wool: 2 }, seconds: 50, price: 150, xp: 18 },
  ],
};
export const BUILDING_NAMES = {
  bakery: "Bakery", dairy: "Dairy", jamKitchen: "Jam kitchen", loom: "Loom",
};

export function storageUsed(state) {
  let used = 0;
  for (const key of Object.keys(state.harvest)) used += state.harvest[key];
  for (const key of Object.keys(state.produce)) used += state.produce[key];
  for (const key of Object.keys(state.goods)) used += state.goods[key];
  return used;
}

export function gainXp(state, amount) {
  state.xp += amount;
  let leveled = false;
  while (state.xp >= state.level * 60) {
    state.xp -= state.level * 60;
    state.level++;
    leveled = true;
  }
  return leveled;
}

export function canCraft(state, recipe) {
  for (const [item, qty] of Object.entries(recipe.needs)) {
    const have = state.harvest[item] ?? state.produce[item] ?? 0;
    if (have < qty) return false;
  }
  return true;
}

export function startCraft(state, building, recipe) {
  if (!canCraft(state, recipe)) return false;
  if (state.production[building]) return false;
  for (const [item, qty] of Object.entries(recipe.needs)) {
    if (state.harvest[item] !== undefined) state.harvest[item] -= qty;
    else state.produce[item] -= qty;
  }
  state.production[building] = { recipe: recipe.id, doneAt: Date.now() + recipe.seconds * 1000 };
  return true;
}

export function collectCraft(state, building) {
  const job = state.production[building];
  if (!job || Date.now() < job.doneAt) return null;
  const recipe = RECIPES[building].find((r) => r.id === job.recipe);
  state.production[building] = null;
  state.goods[recipe.id] = (state.goods[recipe.id] ?? 0) + 1;
  return recipe;
}

export function goodsValue(state) {
  let total = 0;
  for (const recipes of Object.values(RECIPES)) {
    for (const recipe of recipes) total += (state.goods[recipe.id] ?? 0) * recipe.price;
  }
  total += (state.goods.fish ?? 0) * 38;
  return total;
}
