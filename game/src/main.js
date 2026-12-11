// SUNFIELD — a tiny farm. Boot, camera, input, the work-the-soil loop
// (till, sow, water, harvest), the day clock, weather and particles.
import { CROPS, CROP_KEYS, buildCropMesh, growthStage, flatMaterial } from "./crops.js";
import { buildIsland, buildPlots, buildBarn, buildMarketStall,
  buildPondAndTrees, buildFences, buildFarmDecor, animateDecor,
  buildVillage, animateIcons } from "./world.js";
import { buildFarmer, animateFarmer } from "./farmer.js";
import { buildChicken, buildCow, buildGoat, buildPig, buildSheep,
  animateAnimals } from "./animals.js";
import { newFarmState, rollOrders, sellEverything, tryFillOrder,
  harvestValue, seasonOf, gainXp, startCraft, collectCraft,
  storageUsed, BUILDING_NAMES } from "./economy.js";
import { buildHotbar, refreshHud, showToast, setToolLabel,
  toggleShop, shopIsOpen, toggleProduction, productionIsOpen } from "./hud.js";
import { initAudio, sfx } from "./audio.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("gameCanvas");
const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true });
const scene = new BABYLON.Scene(engine);
scene.clearColor = BABYLON.Color4.FromHexString("#6fc3f2ff");
scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
scene.fogDensity = 0.0045;
scene.fogColor = BABYLON.Color3.FromHexString("#bfe3f5");

const camera = new BABYLON.ArcRotateCamera("camera",
  2.24, 0.98, 26, new BABYLON.Vector3(-1.5, 0.6, 0.5), scene);
camera.lowerRadiusLimit = 12;
camera.upperRadiusLimit = 42;
camera.upperBetaLimit = 1.32;
camera.attachControl(canvas, true);
camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");

const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.55, -1, -0.35), scene);
sun.position = new BABYLON.Vector3(18, 26, 12);
sun.intensity = 1.35;
sun.diffuse = BABYLON.Color3.FromHexString("#ffe9c4");
const sky = new BABYLON.HemisphericLight("sky", new BABYLON.Vector3(0, 1, 0), scene);
sky.intensity = 0.85;
sky.diffuse = BABYLON.Color3.FromHexString("#dff2ff");
sky.groundColor = BABYLON.Color3.FromHexString("#7a9a4d");
const shadows = new BABYLON.ShadowGenerator(2048, sun);
shadows.useBlurExponentialShadowMap = true;
shadows.blurKernel = 24;
shadows.bias = 0.0006;

buildIsland(scene);
const plots = buildPlots(scene);
buildBarn(scene);
buildMarketStall(scene);
const nature = buildPondAndTrees(scene);
buildFences(scene);
const decor = buildFarmDecor(scene);
const village = buildVillage(scene);
const BUILDINGS = [
  { id: "bakery", x: -13.4, z: -0.8 },
  { id: "dairy", x: 11.7, z: -1.9 },
  { id: "jamKitchen", x: -4.9, z: -8.3 },
  { id: "loom", x: 1.8, z: -8.6 },
];
const farmer = buildFarmer(scene);
farmer.root.position.set(-1.2, 0, 2.7);
farmer.root.rotation.y = -0.5;
farmer.setTool("hoe");
const animals = [
  buildChicken(scene, 19.2, 0.6), buildChicken(scene, 21.4, 2.8),
  buildChicken(scene, 17.9, 3.4), buildCow(scene, 22.8, 3.2),
  buildPig(scene, 18.4, -2.6), buildSheep(scene, 23.6, -1.4),
];
let goat = null;

// Sprinkler rig in the middle of the field, shown once bought.
const sprinkler = new BABYLON.TransformNode("sprinkler", scene);
sprinkler.position.set(-2.9, 0, 0.6);
const sprinklerPost = BABYLON.MeshBuilder.CreateCylinder("sprinklerPost",
  { diameter: 0.16, height: 1.5, tessellation: 8 }, scene);
sprinklerPost.position.y = 0.75;
sprinklerPost.material = flatMaterial(scene, "#9aa5ad");
sprinklerPost.parent = sprinkler;
const sprinklerHead = BABYLON.MeshBuilder.CreateSphere("sprinklerHead",
  { diameter: 0.42, segments: 10 }, scene);
sprinklerHead.position.y = 1.6;
sprinklerHead.material = flatMaterial(scene, "#4fb3d9");
sprinklerHead.parent = sprinkler;
sprinkler.setEnabled(false);

const state = newFarmState();
rollOrders(state);
let started = false;
let raining = false;
let rainTimer = 0;
const keys = {};
let moveTarget = null;
let camTarget = new BABYLON.Vector3(-1.5, 0.6, 0.5);

buildHotbar(state, (key) => { state.selectedSeed = key; refreshHud(state); });
refreshHud(state);
setToolLabel("🪓", "Hoe — E tills the soil");

function refreshPlotMesh(plot) {
  const stage = growthStage(plot);
  if (plot.cropMesh && (stage !== plot.stage || !plot.crop)) {
    plot.cropMesh.dispose(false, true);
    plot.cropMesh = null;
  }
  if (plot.crop && !plot.cropMesh) {
    plot.cropMesh = buildCropMesh(scene, plot.crop, stage);
    plot.cropMesh.position.set(plot.x, 0.18, plot.z);
    plot.stage = stage;
    for (const mesh of plot.cropMesh.getChildMeshes()) shadows.addShadowCaster(mesh);
  }
  plot.soil.material = flatMaterial(scene,
    plot.locked ? "#9db877" : plot.tilled ? "#7a4a24" : "#8a6a3d");
  for (const furrow of plot.furrows) furrow.setEnabled(plot.tilled && !plot.locked);
  plot.wet.visibility = plot.watered ? 0.85 : 0;
  if (plot.lockSign) plot.lockSign.setEnabled(plot.locked);
}

for (const plot of plots) refreshPlotMesh(plot);
scene.meshes.forEach((m) => { if (m.receiveShadow !== false) m.receiveShadow = true; });
scene.meshes.forEach((m) => { if (m.castShadow) shadows.addShadowCaster(m); });

// ---- particles and floating labels ----------------------------------------
const bursts = [];
function burst(x, y, z, hex, count = 16, speed = 2.4, size = 0.13, gravity = -5) {
  for (let i = 0; i < count; i++) {
    const p = BABYLON.MeshBuilder.CreateSphere("particle",
      { diameter: size * (0.7 + Math.random() * 0.7), segments: 6 }, scene);
    p.position.set(x, y, z);
    p.material = flatMaterial(scene, hex);
    bursts.push({
      mesh: p, life: 0.75 + Math.random() * 0.4, gravity,
      vx: (Math.random() - 0.5) * speed, vy: 1.6 + Math.random() * speed * 0.8,
      vz: (Math.random() - 0.5) * speed,
    });
  }
}

function floatLabel(worldPos, text, color = "#b3541e") {
  const div = document.createElement("div");
  div.textContent = text;
  div.style.cssText = "position:fixed;z-index:15;font:900 24px 'Trebuchet MS',sans-serif;" +
    `color:${color};text-shadow:2px 2px 0 #fff8e6;pointer-events:none;transform:translate(-50%,-50%)`;
  document.body.appendChild(div);
  const start = performance.now();
  const tick = () => {
    const t = (performance.now() - start) / 1300;
    if (t >= 1) { div.remove(); return; }
    const p = BABYLON.Vector3.Project(
      worldPos.add(new BABYLON.Vector3(0, t * 1.7, 0)),
      BABYLON.Matrix.Identity(), scene.getTransformMatrix(),
      camera.viewport.toGlobal(engine.getRenderWidth(), engine.getRenderHeight()));
    div.style.left = p.x + "px";
    div.style.top = p.y + "px";
    div.style.opacity = String(1 - t * t);
    requestAnimationFrame(tick);
  };
  tick();
}

// ---- the work loop ----------------------------------------------------------
function nearestPlot(maxDist = 2.6) {
  let best = null, bestDist = maxDist;
  let lockedBest = null, lockedDist = maxDist;
  for (const plot of plots) {
    const d = Math.hypot(plot.x - farmer.root.position.x, plot.z - farmer.root.position.z);
    if (plot.locked) {
      if (d < lockedDist) { lockedBest = plot; lockedDist = d; }
    } else if (d < bestDist) { best = plot; bestDist = d; }
  }
  return best ?? lockedBest;
}

function spendEnergy(amount) {
  if (state.energy < amount) {
    showToast("😴 Too tired — press N to sleep");
    sfx.error();
    return false;
  }
  state.energy -= amount;
  return true;
}

function faceToward(x, z) {
  farmer.root.rotation.y = Math.atan2(x - farmer.root.position.x, z - farmer.root.position.z);
}

function workPlot(plot) {
  if (!plot) { showToast("Walk to a plot, then press E"); return; }
  if (plot.locked) {
    showToast("🔒 South field — unlock it in the shop (B)");
    sfx.error();
    return;
  }
  faceToward(plot.x, plot.z);
  const targets = state.upgrades.goldenHoe
    ? plots.filter((p) => Math.abs(p.col - plot.col) <= 1 && p.row === plot.row && !p.locked)
    : [plot];
  let acted = false;
  for (const p of targets) acted = workOnePlot(p) || acted;
  if (acted) {
    farmer.swing = 1;
    refreshHud(state);
  }
}

function workOnePlot(plot) {
  const pos = new BABYLON.Vector3(plot.x, 0.7, plot.z);
  if (!plot.tilled) {
    if (!spendEnergy(4)) return false;
    plot.tilled = true;
    farmer.setTool("hoe");
    setToolLabel("🪓", "Hoe — soil tilled");
    burst(plot.x, 0.35, plot.z, "#7a4a24", 18, 2.8, 0.15);
    sfx.till();
  } else if (!plot.crop) {
    const key = state.selectedSeed;
    if (state.seeds[key] <= 0) {
      showToast(`No ${CROPS[key].name} seeds — shop with B`);
      sfx.error();
      return false;
    }
    if (!spendEnergy(2)) return false;
    state.seeds[key]--;
    plot.crop = key;
    plot.growth = 0;
    plot.watered = false;
    farmer.setTool("basket");
    setToolLabel("🧺", `Sowed ${CROPS[key].name} — water it next`);
    burst(plot.x, 0.4, plot.z, "#a8e063", 10, 1.6, 0.1);
    sfx.plant();
  } else if (growthStage(plot) >= 3) {
    if (storageUsed(state) >= state.storageCap) {
      showToast("🏚️ Storage full — sell with M or buy a bigger barn");
      sfx.error();
      return false;
    }
    if (!spendEnergy(3)) return false;
    const key = plot.crop;
    state.harvest[key]++;
    state.totalHarvested++;
    if (gainXp(state, 4)) showToast(`⭐ Level ${state.level}! The farm grows`);
    plot.crop = null;
    plot.growth = 0;
    plot.watered = false;
    farmer.setTool("basket");
    setToolLabel("🧺", `Harvested ${CROPS[key].name}! Sell with M`);
    burst(plot.x, 0.9, plot.z, "#ffd93d", 22, 3.0, 0.13, -3);
    floatLabel(pos, `${CROPS[key].icon} +1`);
    sfx.harvest();
    const ready = state.orders.find((o) => !o.done && state.harvest[o.crop] >= o.qty);
    if (ready) showToast(`🚚 Truck order ready: ${ready.qty} ${CROPS[ready.crop].name} — load it at the truck`);
  } else if (!plot.watered) {
    if (!spendEnergy(2)) return false;
    plot.watered = true;
    farmer.setTool("can");
    setToolLabel("💧", "Watering can — crop drinks deep");
    burst(plot.x, 1.1, plot.z, "#4fb3d9", 26, 1.7, 0.1, -7);
    sfx.water();
  } else {
    const crop = CROPS[plot.crop];
    const left = Math.max(0, crop.growDays - plot.growth).toFixed(1);
    showToast(`${crop.icon} ${crop.name} growing — ${left} day(s) to harvest`);
    return false;
  }
  refreshPlotMesh(plot);
  return true;
}

function collectProduce() {
  for (const animal of animals) {
    if (!animal.hasProduce) continue;
    const d = Math.hypot(animal.root.position.x - farmer.root.position.x,
      animal.root.position.z - farmer.root.position.z);
    if (d < 3.2) {
      animal.hasProduce = false;
      animal.produceTimer = 40;
      const key = { chicken: "egg", cow: "milk", goat: "cheese",
        pig: "bacon", sheep: "wool" }[animal.kind];
      state.produce[key]++;
      floatLabel(animal.root.position.add(new BABYLON.Vector3(0, 1.4, 0)),
        `${animal.produceIcon} +1`);
      showToast(`${animal.produceIcon} Collected ${animal.produceName}`);
      if (animal.kind === "chicken") sfx.cluck();
      if (animal.kind === "cow") sfx.moo();
      refreshHud(state);
      return true;
    }
  }
  return false;
}

function sellAtMarket() {
  const value = harvestValue(state);
  if (value <= 0) { showToast("🧺 Basket is empty — harvest something first"); sfx.error(); return; }
  sellEverything(state);
  showToast(`🪙 Sold the basket for ${value} coins!`);
  floatLabel(new BABYLON.Vector3(8.8, 3.2, 3.6), `🪙 +${value}`, "#a97b00");
  burst(8.8, 2.6, 3.6, "#ffd93d", 30, 3.4, 0.13, -3);
  sfx.coin();
  refreshHud(state);
}

function buyItem(item) {
  if (state.coins < item.price) { sfx.error(); return; }
  state.coins -= item.price;
  item.apply(state);
  sfx.buy();
  showToast(`${item.icon} ${item.name} — yours!`);
  if (item.id === "land") {
    for (const plot of plots) if (plot.row >= 3) { plot.locked = false; refreshPlotMesh(plot); }
  }
  if (item.id === "sprinkler") sprinkler.setEnabled(true);
  if (item.id === "goat" && !goat) {
    goat = buildGoat(scene, 25.2, 1.2);
    animals.push(goat);
    scene.meshes.forEach((m) => { if (m.castShadow) shadows.addShadowCaster(m); });
  }
  refreshHud(state);
}

function advanceDay() {
  state.day++;
  state.minuteOfDay = 7 * 60;
  state.energy = 100;
  raining = Math.random() < 0.3;
  rainTimer = raining ? 26 : 0;
  for (const plot of plots) {
    if (plot.crop) {
      const watered = plot.watered || raining || state.upgrades.sprinkler;
      plot.growth += watered ? 1 : 0.35;
      plot.watered = state.upgrades.sprinkler || raining;
      refreshPlotMesh(plot);
    }
  }
  for (const animal of animals) animal.hasProduce = true;
  rollOrders(state);
  const season = seasonOf(state.day);
  scene.clearColor = BABYLON.Color4.FromHexString(season.sky + "ff");
  sun.intensity = 1.35 * season.sun;
  showToast(`${season.icon} Day ${state.day} — ${season.name}${raining ? " · rain waters the rows" : ""}`);
  sfx.sleep();
  refreshHud(state);
}

// ---- the delivery truck: arrives, loads order by order, leaves full ---------
const truckState = { phase: "parked", timer: 0, loaded: 0, paid: 0 };
village.truck.position.set(11.6, 0, 5.9);
village.truck.rotation.y = 0;
village.setTruckLoad(0);

function nearTruck() {
  return truckState.phase === "parked" &&
    Math.hypot(village.truck.position.x - farmer.root.position.x,
      village.truck.position.z - farmer.root.position.z) < 4.6;
}

function loadTruck() {
  const order = state.orders.find((o) => !o.done && state.harvest[o.crop] >= o.qty);
  if (!order) {
    const next = state.orders.find((o) => !o.done);
    showToast(next
      ? `🚚 Truck waits for ${next.qty} ${CROPS[next.crop].name} (${state.harvest[next.crop]}/${next.qty})`
      : "🚚 Truck is full and ready to roll");
    sfx.error();
    return;
  }
  state.harvest[order.crop] -= order.qty;
  order.done = true;
  truckState.loaded++;
  truckState.paid += order.reward;
  village.setTruckLoad(truckState.loaded * 3);
  burst(village.truck.position.x, 2.6, village.truck.position.z, "#ffd93d", 18, 2.4, 0.12, -3);
  floatLabel(village.truck.position.add(new BABYLON.Vector3(0, 3.4, 0)),
    `${CROPS[order.crop].icon} loaded!`);
  sfx.harvest();
  if (state.orders.every((o) => o.done)) {
    showToast("🚚 Truck full! Off to market it goes…");
    truckState.phase = "leaving";
    truckState.timer = 0;
  } else {
    showToast(`🚚 Loaded ${order.qty} ${CROPS[order.crop].name} — ${state.orders.filter((o) => !o.done).length} order(s) to go`);
  }
  refreshHud(state);
}

function driveTruckAlong(dt, waypoints, speed, onDone) {
  const truck = village.truck;
  const target = waypoints[0];
  if (!target) { onDone(); return; }
  const dx = target.x - truck.position.x;
  const dz = target.z - truck.position.z;
  const dist = Math.hypot(dx, dz);
  const step = speed * dt;
  truck.rotation.y = Math.atan2(dx, dz);
  truck.position.y = Math.abs(Math.sin(performance.now() / 65)) * 0.045;
  if (dist <= step) {
    truck.position.x = target.x;
    truck.position.z = target.z;
    waypoints.shift();
    if (waypoints.length === 0) {
      truck.position.y = 0;
      onDone();
    }
  } else {
    truck.position.x += (dx / dist) * step;
    truck.position.z += (dz / dist) * step;
  }
}

function updateTruck(dt) {
  const truck = village.truck;
  if (truckState.phase === "leaving") {
    truckState.timer += dt;
    if (truckState.timer > 0.9) {
      if (!truckState.route) {
        truckState.route = [
          { x: 11.6, z: 11.4 }, { x: 15.5, z: 12.6 }, { x: 46, z: 12.6 },
        ];
      }
      driveTruckAlong(dt, truckState.route, 9.5, () => {
        state.coins += truckState.paid;
        state.totalEarned += truckState.paid;
        if (gainXp(state, 20)) showToast(`⭐ Level ${state.level}! The farm grows`);
        showToast(`🪙 Truck sold everything for ${truckState.paid} coins!`);
        sfx.coin();
        truckState.paid = 0;
        truckState.loaded = 0;
        truckState.route = null;
        village.setTruckLoad(0);
        truckState.phase = "gone";
        truckState.timer = 0;
        rollOrders(state);
        refreshHud(state);
      });
    }
  } else if (truckState.phase === "gone") {
    truckState.timer += dt;
    if (truckState.timer > 14) {
      truck.position.set(-46, 0, 12.6);
      truckState.route = [
        { x: 8.2, z: 12.6 }, { x: 11.6, z: 11.4 }, { x: 11.6, z: 5.9 },
      ];
      truckState.phase = "arriving";
      showToast("🚚 A truck is coming down the highway!");
    }
  } else if (truckState.phase === "arriving") {
    driveTruckAlong(dt, truckState.route, 9.5, () => {
      truck.rotation.y = 0;
      truckState.route = null;
      truckState.phase = "parked";
      showToast("🚚 Truck parked — load the orders with E");
      sfx.buy();
    });
  }
  village.icons.truck.position.set(truck.position.x, 4.6, truck.position.z);
  village.icons.truck.setEnabled(truckState.phase === "parked");
}

// ---- production buildings and fishing ---------------------------------------
function nearestBuilding(maxDist = 4.6) {
  for (const b of BUILDINGS) {
    if (Math.hypot(b.x - farmer.root.position.x, b.z - farmer.root.position.z) < maxDist) {
      return b.id;
    }
  }
  return null;
}

function craftAt(building, recipe) {
  if (startCraft(state, building, recipe)) {
    showToast(`${recipe.icon} ${recipe.name} cooking at the ${BUILDING_NAMES[building]}…`);
    sfx.plant();
  } else {
    sfx.error();
  }
  refreshHud(state);
}

function collectAt(building) {
  const recipe = collectCraft(state, building);
  if (recipe) {
    showToast(`${recipe.icon} ${recipe.name} ready — sell with M for 🪙${recipe.price}`);
    if (gainXp(state, recipe.xp)) showToast(`⭐ Level ${state.level}! The farm grows`);
    sfx.harvest();
  }
  refreshHud(state);
}

function nearPond() {
  return Math.hypot(-10.6 - farmer.root.position.x, 6.4 - farmer.root.position.z) < 4.4;
}

let fishing = false;
function fishAtPond() {
  if (fishing) return;
  if (!spendEnergy(3)) return;
  fishing = true;
  farmer.setTool("basket");
  setToolLabel("🎣", "Fishing — wait for the splash…");
  faceToward(-10.6, 6.4);
  farmer.swing = 1;
  showToast("🎣 Cast the line…");
  setTimeout(() => {
    fishing = false;
    const caught = Math.random() < 0.78;
    if (caught) {
      state.goods.fish = (state.goods.fish ?? 0) + 1;
      floatLabel(new BABYLON.Vector3(-10.6, 1.2, 6.4), "🐟 +1");
      burst(-10.6, 0.5, 6.4, "#7ec8e3", 20, 2.2, 0.1, -6);
      showToast("🐟 Caught a fish! Sells for 🪙38");
      if (gainXp(state, 5)) showToast(`⭐ Level ${state.level}! The farm grows`);
      sfx.harvest();
    } else {
      showToast("🎣 It slipped away… try again");
      sfx.error();
    }
    refreshHud(state);
  }, 1600 + Math.random() * 1400);
}

// ---- input ------------------------------------------------------------------
window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (!started) return;
  const num = parseInt(e.key, 10);
  if (num >= 1 && num <= 7) {
    state.selectedSeed = CROP_KEYS[num - 1];
    showToast(`${CROPS[state.selectedSeed].icon} ${CROPS[state.selectedSeed].name} seeds selected`);
    refreshHud(state);
  }
  if (e.key === "Escape") {
    toggleProduction(state, "bakery", craftAt, collectAt, false);
    toggleShop(state, buyItem, false);
  }
  if (e.key.toLowerCase() === "e" || e.key === " ") {
    const building = nearestBuilding();
    if (nearTruck()) {
      loadTruck();
    } else if (building) {
      toggleProduction(state, building, craftAt, collectAt, true);
    } else if (nearPond()) {
      fishAtPond();
    } else if (!collectProduce()) {
      workPlot(nearestPlot());
    }
  }
  if (e.key.toLowerCase() === "b") toggleShop(state, buyItem);
  if (e.key.toLowerCase() === "m") sellAtMarket();
  if (e.key.toLowerCase() === "n") advanceDay();
});
window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

canvas.addEventListener("pointerdown", (e) => {
  if (!started || shopIsOpen() || productionIsOpen()) return;
  const pick = scene.pick(e.clientX, e.clientY);
  if (!pick.hit) return;
  const plot = plots.find((p) => p.soil === pick.pickedMesh);
  if (plot) {
    const d = Math.hypot(plot.x - farmer.root.position.x, plot.z - farmer.root.position.z);
    if (d < 3.0) workPlot(plot);
    else moveTarget = { x: plot.x + 1.3, z: plot.z + 1.3, plot };
    return;
  }
  moveTarget = { x: pick.pickedPoint.x, z: pick.pickedPoint.z, plot: null };
});

document.getElementById("startOverlay").addEventListener("click", () => {
  document.getElementById("startOverlay").style.display = "none";
  started = true;
  initAudio();
  showToast("🌱 Till a plot with E, sow seeds 1–5");
});

// ---- rain -------------------------------------------------------------------
const rainDrops = [];
function updateRain(dt) {
  if (raining && rainTimer > 0) {
    rainTimer -= dt;
    if (rainTimer <= 0) raining = false;
    for (let i = 0; i < 3; i++) {
      const drop = BABYLON.MeshBuilder.CreateCylinder("rain",
        { diameter: 0.035, height: 0.55, tessellation: 4 }, scene);
      drop.position.set(farmer.root.position.x + (Math.random() - 0.5) * 30,
        11, farmer.root.position.z + (Math.random() - 0.5) * 22);
      drop.material = flatMaterial(scene, "#7ec8e3");
      rainDrops.push({ mesh: drop, life: 1.1 });
    }
    if (Math.random() < dt * 2) {
      const plot = plots[Math.floor(Math.random() * plots.length)];
      if (plot.crop && !plot.watered) { plot.watered = true; refreshPlotMesh(plot); }
    }
  }
  for (let i = rainDrops.length - 1; i >= 0; i--) {
    const drop = rainDrops[i];
    drop.mesh.position.y -= dt * 13;
    drop.life -= dt;
    if (drop.life <= 0 || drop.mesh.position.y < 0) {
      drop.mesh.dispose();
      rainDrops.splice(i, 1);
    }
  }
}

// ---- main loop ----------------------------------------------------------------
let lastTime = performance.now();
scene.registerBeforeRender(() => {
  const now = performance.now();
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;

  let mx = 0, mz = 0;
  if (started && !shopIsOpen() && !productionIsOpen()) {
    let fwd = 0, side = 0;
    if (keys["w"] || keys["arrowup"]) fwd += 1;
    if (keys["s"] || keys["arrowdown"]) fwd -= 1;
    if (keys["a"] || keys["arrowleft"]) side -= 1;
    if (keys["d"] || keys["arrowright"]) side += 1;
    // camera-relative: W walks away from the camera, D walks screen-right
    const fx = -Math.cos(camera.alpha), fz = -Math.sin(camera.alpha);
    mx = fx * fwd + fz * side;
    mz = fz * fwd - fx * side;
  }
  const speed = state.upgrades.boots ? 6.4 : 4.4;
  let moving = false;
  if (mx !== 0 || mz !== 0) {
    moveTarget = null;
    const len = Math.hypot(mx, mz);
    farmer.root.position.x += (mx / len) * speed * dt;
    farmer.root.position.z += (mz / len) * speed * dt;
    farmer.root.rotation.y = Math.atan2(mx, mz);
    moving = true;
  } else if (moveTarget) {
    const dx = moveTarget.x - farmer.root.position.x;
    const dz = moveTarget.z - farmer.root.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.25) {
      if (moveTarget.plot) workPlot(moveTarget.plot);
      moveTarget = null;
    } else {
      farmer.root.position.x += (dx / dist) * speed * dt;
      farmer.root.position.z += (dz / dist) * speed * dt;
      farmer.root.rotation.y = Math.atan2(dx, dz);
      moving = true;
    }
  }
  farmer.root.position.x = Math.max(-14.5, Math.min(28.2, farmer.root.position.x));
  farmer.root.position.z = Math.max(-9.6, Math.min(9.8, farmer.root.position.z));
  animateFarmer(farmer, dt, moving);
  window.__sunfield = { farmer, camera, scene };
  for (const animal of animals) {
    if (!animal.hasProduce && animal.produceTimer > 0) {
      animal.produceTimer -= dt;
      if (animal.produceTimer <= 0) animal.hasProduce = true;
    }
  }
  animateAnimals(animals, dt, time);
  animateDecor(decor, dt, time);
  animateIcons(village.icons, time);
  if (started) updateTruck(dt);
  for (const cloud of nature.clouds) {
    cloud.position.x += dt * 0.45;
    if (cloud.position.x > 30) cloud.position.x = -30;
  }
  if (sprinkler.isEnabled() && started) {
    sprinklerHead.rotation.y += dt * 3.2;
    if (Math.random() < dt * 22) {
      burst(-2.9 + (Math.random() - 0.5) * 7, 1.7, 0.6 + (Math.random() - 0.5) * 6,
        "#4fb3d9", 2, 0.7, 0.08, -6);
    }
  }
  for (let i = bursts.length - 1; i >= 0; i--) {
    const p = bursts[i];
    p.life -= dt;
    p.vy += p.gravity * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    if (p.life <= 0 || p.mesh.position.y < 0.03) {
      p.mesh.dispose();
      bursts.splice(i, 1);
    }
  }
  updateRain(dt);

  if (started) {
    state.minuteOfDay += dt * 2.2;
    if (state.minuteOfDay >= 22 * 60) advanceDay();
    const hour = state.minuteOfDay / 60;
    const dayFrac = Math.max(0, Math.min(1, (hour - 6) / 14));
    sun.intensity = (0.55 + Math.sin(dayFrac * Math.PI) * 0.95) * seasonOf(state.day).sun;
    if (Math.floor(now / 500) !== Math.floor((now - dt * 1000) / 500)) refreshHud(state);
  }
  camTarget = BABYLON.Vector3.Lerp(camTarget,
    new BABYLON.Vector3(farmer.root.position.x * 0.55 - 0.8, 0.6,
      farmer.root.position.z * 0.55), 0.04);
  if (!shotMode) camera.setTarget(camTarget);
});

engine.runRenderLoop(() => scene.render());
window.addEventListener("resize", () => engine.resize());

// ---- staged screenshots ---------------------------------------------------------
const shotMode = new URLSearchParams(location.search).get("shot");
if (shotMode) {
  document.getElementById("startOverlay").style.display = "none";
  started = true;
  stageShot(shotMode, {
    scene, camera, state, plots, farmer, animals, refreshPlotMesh, refreshHud,
    setToolLabel, toggleShop, buyItem, sun, sprinkler,
    village,
    addGoat: () => {
      if (!goat) { goat = buildGoat(scene, 25.2, 1.2); animals.push(goat); }
      return goat;
    },
  });
}
