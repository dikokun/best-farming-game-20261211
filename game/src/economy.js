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
    seeds, harvest, produce: { egg: 0, milk: 0, cheese: 0 },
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
  total += state.produce.egg * 9 + state.produce.milk * 22 + state.produce.cheese * 30;
  return total;
}

export function sellEverything(state) {
  const value = harvestValue(state);
  for (const key of CROP_KEYS) state.harvest[key] = 0;
  state.produce = { egg: 0, milk: 0, cheese: 0 };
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
];
