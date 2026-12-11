// Staged screenshot scenes (?shot=cover|plot|animals|shop): the farm at its
// most complete — every crop stage in the tilled rows, the farmer mid-swing,
// animals with produce, a full basket and the market orders on show.
import { CROP_KEYS } from "./crops.js";

function plantAt(ctx, col, row, crop, growth, watered = true) {
  const plot = ctx.plots.find((p) => p.col === col && p.row === row);
  plot.locked = false;
  plot.tilled = true;
  plot.crop = crop;
  plot.growth = growth;
  plot.watered = watered;
  ctx.refreshPlotMesh(plot);
}

function fillField(ctx) {
  const plan = [
    ["wheat", 2], ["corn", 4], ["carrot", 3], ["tomato", 4], ["sunflower", 5], ["pumpkin", 6],
    ["carrot", 1.9], ["strawberry", 5], ["wheat", 0.7], ["pumpkin", 3.8], ["sunflower", 3.2], ["tomato", 4],
    ["sunflower", 5], ["pumpkin", 2.2], ["carrot", 3], ["corn", 2.6], ["tomato", 1.4], ["strawberry", 3.4],
    ["pumpkin", 6], ["sunflower", 1.6], ["tomato", 4], ["carrot", 2.1], ["wheat", 1.25], ["pumpkin", 4.4],
  ];
  plan.forEach(([crop, growth], i) => {
    plantAt(ctx, i % 6, Math.floor(i / 6), crop, growth, i % 3 !== 0);
  });
}

const VARIANTS = [
  { minute: 9 * 60 + 40, energy: 82, level: 7, xp: 310,
    orders: [["tomato", 3, 211], ["wheat", 6, 154], ["pumpkin", 2, 352]] },
  { minute: 13 * 60 + 15, energy: 54, level: 8, xp: 120,
    orders: [["corn", 4, 238], ["carrot", 5, 141], ["strawberry", 3, 296]] },
  { minute: 16 * 60 + 50, energy: 31, level: 9, xp: 260,
    orders: [["sunflower", 3, 264], ["tomato", 5, 342], ["wheat", 8, 205]] },
  { minute: 11 * 60 + 5, energy: 67, level: 11, xp: 90,
    orders: [["pumpkin", 3, 518], ["strawberry", 4, 388], ["corn", 6, 352]] },
];
let variantIndex = 0;
function richState(ctx, day, coins) {
  const v = VARIANTS[variantIndex++ % VARIANTS.length];
  const s = ctx.state;
  s.day = day;
  s.coins = coins;
  s.energy = v.energy;
  s.minuteOfDay = v.minute;
  s.seeds = { wheat: 12, carrot: 9, tomato: 7, sunflower: 5, pumpkin: 4, corn: 6, strawberry: 5 };
  s.harvest = { wheat: 6, carrot: 4, tomato: 3, sunflower: 2, pumpkin: 1, corn: 3, strawberry: 2 };
  s.produce = { egg: 4, milk: 2, cheese: 1, wool: 2, bacon: 1 };
  s.goods = { bread: 2, jam: 1, fish: 3 };
  s.level = v.level;
  s.xp = v.xp;
  s.storageCap = 100;
  s.selectedSeed = "tomato";
  s.orders = v.orders.map(([crop, qty, reward], i) => ({
    who: ["Innkeeper Rosa", "Baker Tomas", "Chef Nadia"][i],
    crop, qty, reward, done: false,
  }));
  ctx.refreshHud(s);
}

export function stageShot(name, ctx) {
  const { camera, farmer, animals, sun } = ctx;
  sun.intensity = 1.5;
  if (name === "cover") {
    fillField(ctx);
    richState(ctx, 9, 486);
    ctx.state.upgrades.land = true;
    ctx.state.upgrades.sprinkler = true;
    ctx.sprinkler.setEnabled(true);
    const goat = ctx.addGoat();
    goat.hasProduce = true;
    for (const a of animals) a.hasProduce = true;
    ctx.village.setTruckLoad(6);
    farmer.root.position.set(-0.6, 0, 5.9);
    farmer.root.rotation.y = -0.55;
    farmer.root.scaling.setAll(1.18);
    farmer.setTool("hoe");
    farmer.frozenSwing = 0.45;
    ctx.setToolLabel("🪓", "Hoe — E tills the soil");
    camera.setTarget(new BABYLON.Vector3(2.6, 0.4, -0.6));
    camera.alpha = 2.02;
    camera.beta = 1.04;
    camera.radius = 36;
  } else if (name === "plot") {
    fillField(ctx);
    richState(ctx, 12, 612);
    farmer.root.position.set(-3.2, 0, 4.3);
    farmer.root.rotation.y = -0.9;
    farmer.root.scaling.setAll(1.18);
    farmer.setTool("can");
    farmer.frozenSwing = 0.5;
    ctx.setToolLabel("💧", "Watering can — crop drinks deep");
    camera.setTarget(new BABYLON.Vector3(-3.4, 0.5, 0.6));
    camera.alpha = 2.35;
    camera.beta = 1.04;
    camera.radius = 16.5;
  } else if (name === "animals") {
    fillField(ctx);
    richState(ctx, 16, 904);
    ctx.addGoat();
    for (const a of animals) a.hasProduce = true;
    farmer.root.position.set(5.9, 0, 5.4);
    farmer.root.rotation.y = -0.35;
    farmer.root.scaling.setAll(1.18);
    farmer.setTool("basket");
    farmer.frozenSwing = 0.55;
    ctx.setToolLabel("🧺", "Basket — eggs, milk and cheese");
    camera.setTarget(new BABYLON.Vector3(6.6, 0.5, 5.6));
    camera.alpha = 1.95;
    camera.beta = 1.02;
    camera.radius = 18.5;
  } else if (name === "shop") {
    fillField(ctx);
    richState(ctx, 21, 1280);
    ctx.state.upgrades.sprinkler = true;
    ctx.state.upgrades.boots = true;
    ctx.sprinkler.setEnabled(true);
    farmer.root.position.set(4.4, 0, 3.2);
    farmer.root.rotation.y = 0.9;
    farmer.setTool("hoe");
    ctx.setToolLabel("🪓", "Golden hoe next — 300 coins");
    camera.setTarget(new BABYLON.Vector3(0.5, 0.4, 1.2));
    camera.alpha = 2.24;
    camera.beta = 0.98;
    camera.radius = 25;
    ctx.toggleShop(ctx.state, ctx.buyItem, true);
  }
}
