// DOM HUD: day and season counter, clock, coins, energy, the seed-and-harvest
// hotbar, market orders, toasts and the supply shop panel.
import { CROPS, CROP_KEYS } from "./crops.js";
import { seasonOf, SHOP_ITEMS, harvestValue, RECIPES, BUILDING_NAMES,
  canCraft, storageUsed } from "./economy.js";

const el = (id) => document.getElementById(id);
let toastTimer = null;

export function buildHotbar(state, onSelect) {
  const bar = el("hotbar");
  bar.innerHTML = "";
  CROP_KEYS.forEach((key, i) => {
    const crop = CROPS[key];
    const slot = document.createElement("div");
    slot.className = "slot";
    slot.id = "slot_" + key;
    slot.innerHTML =
      `<div class="key">${i + 1}</div><div class="icon">${crop.icon}</div>` +
      `<div class="cropName">${crop.name.toUpperCase()}</div>` +
      `<div class="counts" id="counts_${key}"></div>`;
    slot.style.pointerEvents = "auto";
    slot.style.cursor = "pointer";
    slot.addEventListener("click", () => onSelect(key));
    bar.appendChild(slot);
  });
  const produce = document.createElement("div");
  produce.className = "slot";
  produce.innerHTML =
    `<div class="icon">🧺</div><div class="cropName">BASKET</div>` +
    `<div class="counts" id="counts_produce"></div>`;
  bar.appendChild(produce);
}

export function refreshHud(state) {
  const season = seasonOf(state.day);
  el("seasonLabel").textContent = `${season.icon} ${season.name}`;
  el("dayValue").textContent = "Day " + state.day;
  const hh = String(Math.floor(state.minuteOfDay / 60)).padStart(2, "0");
  const mm = String(Math.floor(state.minuteOfDay % 60)).padStart(2, "0");
  el("clockValue").textContent = `${hh}:${mm}`;
  el("coinValue").textContent = "🪙 " + state.coins;
  el("energyFill").style.width = Math.max(0, state.energy) + "%";
  for (const key of CROP_KEYS) {
    el("counts_" + key).textContent =
      `seed ${state.seeds[key]} · crop ${state.harvest[key]}`;
    el("slot_" + key).classList.toggle("selected", state.selectedSeed === key);
  }
  el("counts_produce").textContent =
    `🥚${state.produce.egg} 🥛${state.produce.milk} 🧀${state.produce.cheese} 🧶${state.produce.wool ?? 0} 🥓${state.produce.bacon ?? 0}`;
  refreshLevelStorage(state);
  const list = el("orderList");
  list.innerHTML = "";
  for (const order of state.orders) {
    const row = document.createElement("div");
    row.className = "order" + (order.done ? " done" : "");
    const have = Math.min(state.harvest[order.crop], order.qty);
    row.innerHTML = order.done
      ? `<span>✓ ${order.who}</span><span>🪙${order.reward}</span>`
      : `<span>${CROPS[order.crop].icon} ${order.qty} ${CROPS[order.crop].name} ${have}/${order.qty}</span><span>🪙${order.reward}</span>`;
    list.appendChild(row);
  }
}

export function showToast(text) {
  const toast = el("toast");
  toast.textContent = text;
  toast.style.opacity = "1";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.opacity = "0"; }, 2400);
}

export function setToolLabel(icon, name) {
  el("toolName").textContent = `${icon} ${name}`;
}

export function toggleShop(state, onBuy, force) {
  const shop = el("shop");
  const open = force !== undefined ? force : shop.style.display !== "block";
  shop.style.display = open ? "block" : "none";
  el("toolCard").style.visibility = open ? "hidden" : "visible";
  if (!open) return;
  el("shopSub").textContent =
    `You hold 🪙 ${state.coins} · basket worth 🪙 ${harvestValue(state)} — press B to close`;
  const rows = el("shopRows");
  rows.innerHTML = "";
  for (const item of SHOP_ITEMS) {
    const owned = item.once && state.upgrades[item.once];
    const row = document.createElement("div");
    row.className = "shopRow";
    row.innerHTML =
      `<span>${item.icon} ${item.name}<br><small style="color:#6b4a1f">${item.desc}</small></span>`;
    const btn = document.createElement("button");
    btn.textContent = owned ? "OWNED" : `🪙 ${item.price}`;
    btn.disabled = owned || state.coins < item.price;
    btn.addEventListener("click", () => { onBuy(item); toggleShop(state, onBuy, true); });
    row.appendChild(btn);
    rows.appendChild(row);
  }
}

export function shopIsOpen() {
  return el("shop").style.display === "block";
}


export function refreshLevelStorage(state) {
  el("levelValue").textContent = state.level;
  el("xpFill").style.width =
    Math.min(100, (state.xp / (state.level * 60)) * 100) + "%";
  el("storageValue").textContent = `${storageUsed(state)}/${state.storageCap}`;
}

let openBuilding = null;
export function toggleProduction(state, building, onCraft, onCollect, force) {
  const panel = el("production");
  const open = force !== undefined ? force : panel.style.display !== "block";
  panel.style.display = open ? "block" : "none";
  openBuilding = open ? building : null;
  if (!open) return;
  el("productionTitle").textContent =
    `${{ bakery: "🍞", dairy: "🥛", jamKitchen: "🍓", loom: "🧶" }[building]} ${BUILDING_NAMES[building].toUpperCase()}`;
  const job = state.production[building];
  const rows = el("productionRows");
  rows.innerHTML = "";
  if (job) {
    const recipe = RECIPES[building].find((r) => r.id === job.recipe);
    const left = Math.max(0, Math.ceil((job.doneAt - Date.now()) / 1000));
    const row = document.createElement("div");
    row.className = "shopRow";
    row.innerHTML = `<span>${recipe.icon} ${recipe.name} — ${left > 0 ? `ready in ${left}s` : "READY!"}</span>`;
    const btn = document.createElement("button");
    btn.textContent = left > 0 ? "⏳" : "COLLECT";
    btn.disabled = left > 0;
    btn.addEventListener("click", () => {
      onCollect(building);
      toggleProduction(state, building, onCraft, onCollect, true);
    });
    row.appendChild(btn);
    rows.appendChild(row);
    return;
  }
  for (const recipe of RECIPES[building]) {
    const needs = Object.entries(recipe.needs)
      .map(([item, qty]) => `${qty}× ${item}`).join(" + ");
    const row = document.createElement("div");
    row.className = "shopRow";
    row.innerHTML =
      `<span>${recipe.icon} ${recipe.name}<br><small style="color:#6b4a1f">${needs} · ${recipe.seconds}s · sells 🪙${recipe.price} · ⭐${recipe.xp} XP</small></span>`;
    const btn = document.createElement("button");
    btn.textContent = "MAKE";
    btn.disabled = !canCraft(state, recipe);
    btn.addEventListener("click", () => {
      onCraft(building, recipe);
      toggleProduction(state, building, onCraft, onCollect, true);
    });
    row.appendChild(btn);
    rows.appendChild(row);
  }
}

export function productionIsOpen() {
  return el("production").style.display === "block";
}
export function productionBuilding() {
  return openBuilding;
}
