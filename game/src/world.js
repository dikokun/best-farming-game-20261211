// The farm island: tilled plot grid, red barn, market stall, pond, trees, fences,
// paths and flowers — a tended diorama in a warm palette.
import { flatMaterial } from "./crops.js";

export const PLOT_COLS = 6;
export const PLOT_ROWS = 4;
export const PLOT_SIZE = 1.7;
export const PLOT_ORIGIN = { x: -7.6, z: -2.4 };

export function plotPosition(col, row) {
  return {
    x: PLOT_ORIGIN.x + col * (PLOT_SIZE + 0.28),
    z: PLOT_ORIGIN.z + row * (PLOT_SIZE + 0.28),
  };
}

function box(scene, parent, hex, x, y, z, w, h, d, ry = 0) {
  const b = BABYLON.MeshBuilder.CreateBox("box", { width: w, height: h, depth: d }, scene);
  b.position.set(x, y, z);
  b.rotation.y = ry;
  b.material = flatMaterial(scene, hex);
  if (parent) b.parent = parent;
  b.castShadow = true;
  b.receiveShadow = true;
  return b;
}

function ball(scene, parent, hex, x, y, z, d, sy = 1) {
  const s = BABYLON.MeshBuilder.CreateSphere("ball", { diameter: d, segments: 12 }, scene);
  s.position.set(x, y, z);
  s.scaling.y = sy;
  s.material = flatMaterial(scene, hex);
  if (parent) s.parent = parent;
  s.castShadow = true;
  return s;
}

function cone(scene, parent, hex, x, y, z, d, h) {
  const c = BABYLON.MeshBuilder.CreateCylinder("cone",
    { diameterTop: 0.03, diameterBottom: d, height: h, tessellation: 9 }, scene);
  c.position.set(x, y, z);
  c.material = flatMaterial(scene, hex);
  if (parent) c.parent = parent;
  c.castShadow = true;
  return c;
}

export function buildIsland(scene) {
  const root = new BABYLON.TransformNode("island", scene);
  const grass = box(scene, root, "#63b83e", 0, -0.55, 0, 30, 1.1, 22);
  grass.castShadow = false;
  box(scene, root, "#5da83c", 0, -1.25, 0, 31.4, 0.5, 23.4).castShadow = false;
  box(scene, root, "#8a5a2b", 0, -2.1, 0, 29, 1.4, 21).castShadow = false;
  // countryside ground running to the horizon, a highway along the south,
  // distant hills and tree clusters — the farm sits in a valley, not on a cliff
  const ground = BABYLON.MeshBuilder.CreateCylinder("countryside",
    { diameter: 260, height: 0.5, tessellation: 44 }, scene);
  ground.position.y = -0.29;
  ground.material = flatMaterial(scene, "#69b741");
  ground.parent = root;
  ground.receiveShadow = true;
  for (let i = 0; i < 9; i++) {
    const patch = BABYLON.MeshBuilder.CreateCylinder("meadowPatch",
      { diameter: 26 + (i % 3) * 12, height: 0.1, tessellation: 22 }, scene);
    const a = i * 0.83 + 0.4;
    patch.position.set(Math.cos(a) * (34 + (i % 4) * 13), -0.02, Math.sin(a) * (30 + (i % 3) * 12));
    patch.material = flatMaterial(scene, i % 2 ? "#74c149" : "#5cae38");
    patch.parent = root;
  }
  // the highway: asphalt, edge lines, dashed centre line, lamps
  const highway = box(scene, root, "#4a4a52", 0, 0.02, 12.6, 260, 0.1, 5.2);
  highway.castShadow = false;
  for (const dz of [-2.35, 2.35]) {
    const edge = box(scene, root, "#fdf6e3", 0, 0.09, 12.6 + dz, 260, 0.04, 0.22);
    edge.castShadow = false;
  }
  for (let x = -64; x <= 64; x += 4) {
    const dash = box(scene, root, "#ffd93d", x, 0.09, 12.6, 2.1, 0.04, 0.3);
    dash.castShadow = false;
  }
  for (let x = -36; x <= 36; x += 12) {
    box(scene, root, "#3a3a3a", x, 1.9, 15.6, 0.16, 3.8, 0.16);
    ball(scene, root, "#ffe9a8", x, 4.05, 15.6, 0.55);
    box(scene, root, "#3a3a3a", x + 6, 1.9, 9.6, 0.16, 3.8, 0.16);
    ball(scene, root, "#ffe9a8", x + 6, 4.05, 9.6, 0.55);
  }
  // paved driveway from the highway into the farmyard, curbs and dashes
  const lane = box(scene, root, "#5d6167", 11.6, 0.05, 9.0, 3.4, 0.1, 7.6);
  lane.castShadow = false;
  for (const dx of [-1.72, 1.72]) {
    const curb = box(scene, root, "#fdf6e3", 11.6 + dx, 0.12, 9.0, 0.18, 0.14, 7.6);
    curb.castShadow = false;
  }
  for (let z = 5.8; z <= 12.2; z += 1.6) {
    const dash = box(scene, root, "#ffd93d", 11.6, 0.12, z, 0.26, 0.04, 0.9);
    dash.castShadow = false;
  }
  const pad = box(scene, root, "#5d6167", 11.6, 0.05, 5.9, 5.6, 0.1, 3.4);
  pad.castShadow = false;
  // distant hills
  const hills = [[-52, -34, 17], [38, -44, 21], [64, 6, 15], [-68, 16, 19],
    [8, -62, 24], [-30, 52, 16], [52, 44, 18]];
  for (const [x, z, r] of hills) {
    const hill = ball(scene, root, "#5da83c", x, -r * 0.32, z, r * 2, 0.62);
    hill.castShadow = false;
    ball(scene, root, "#4d9f3a", x + r * 0.5, -r * 0.2, z + r * 0.3, r * 1.1, 0.6)
      .castShadow = false;
  }
  // far tree clusters
  let treeSeed = 53;
  const trand = () => (treeSeed = (treeSeed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) {
    const a = trand() * Math.PI * 2;
    const dist = 27 + trand() * 42;
    const x = Math.cos(a) * dist;
    const z = Math.sin(a) * dist * 0.82;
    if (Math.abs(z - 12.6) < 6) continue;
    const s = 1.1 + trand() * 1.3;
    box(scene, root, "#7a4a24", x, 0.8 * s, z, 0.4 * s, 1.6 * s, 0.4 * s).castShadow = false;
    ball(scene, root, i % 3 ? "#2f9e33" : "#3cb54a", x, 2.5 * s, z, 2.6 * s, 0.9)
      .castShadow = false;
  }
  // mown stripes
  for (let i = 0; i < 7; i++) {
    const stripe = box(scene, root, i % 2 ? "#6fc247" : "#5cae38",
      -13.5 + i * 4.5, 0.012, 0, 4.5, 0.024, 21.6);
    stripe.castShadow = false;
  }
  // dirt path from barn to plots
  for (let i = 0; i < 9; i++) {
    const stone = BABYLON.MeshBuilder.CreateCylinder("stone",
      { diameter: 1.15, height: 0.07, tessellation: 9 }, scene);
    stone.position.set(4.6 - i * 0.92, 0.035, 3.4 - i * 0.34 + Math.sin(i * 1.7) * 0.22);
    stone.material = flatMaterial(scene, "#e3d3ac");
    stone.parent = root;
    stone.receiveShadow = true;
  }
  return root;
}

export function buildPlots(scene) {
  const plots = [];
  for (let row = 0; row < PLOT_ROWS; row++) {
    for (let col = 0; col < PLOT_COLS; col++) {
      const { x, z } = plotPosition(col, row);
      const locked = row >= 3;
      const root = new BABYLON.TransformNode(`plot_${col}_${row}`, scene);
      root.position.set(x, 0, z);
      const soil = box(scene, root, locked ? "#9db877" : "#7a4a24",
        0, 0.09, 0, PLOT_SIZE, 0.18, PLOT_SIZE);
      soil.name = `soil_${col}_${row}`;
      const furrows = [];
      for (let f = 0; f < 4; f++) {
        furrows.push(box(scene, root, "#5f3717",
          -0.6 + f * 0.4, 0.2, 0, 0.18, 0.07, PLOT_SIZE - 0.16));
      }
      const wet = box(scene, root, "#4a2c12", 0, 0.185, 0,
        PLOT_SIZE - 0.06, 0.03, PLOT_SIZE - 0.06);
      wet.visibility = 0;
      let lockSign = null;
      if (locked) {
        lockSign = new BABYLON.TransformNode("lockSign", scene);
        lockSign.parent = root;
        box(scene, lockSign, "#8a5a2b", 0, 0.5, 0, 0.12, 1.0, 0.12);
        box(scene, lockSign, "#c98d4b", 0, 1.05, 0, 1.15, 0.55, 0.1);
      }
      plots.push({
        col, row, x, z, root, soil, furrows, wet, lockSign,
        tilled: !locked, locked, crop: null, growth: 0, watered: false,
        cropMesh: null, stage: -1,
      });
    }
  }
  return plots;
}

export function buildBarn(scene) {
  const barn = new BABYLON.TransformNode("barn", scene);
  barn.position.set(9.6, 0, -6.4);
  barn.rotation.y = -0.32;
  box(scene, barn, "#c0392b", 0, 1.7, 0, 5.6, 3.4, 4.4);
  const roofL = box(scene, barn, "#8e2f24", -1.55, 4.15, 0, 3.6, 0.28, 5.0);
  roofL.rotation.z = 0.62;
  const roofR = box(scene, barn, "#8e2f24", 1.55, 4.15, 0, 3.6, 0.28, 5.0);
  roofR.rotation.z = -0.62;
  box(scene, barn, "#fdf6e3", 0, 3.62, 2.21, 2.2, 1.1, 0.06);
  box(scene, barn, "#7a2a1e", 0, 1.25, 2.21, 2.3, 2.5, 0.08);
  box(scene, barn, "#fdf6e3", -1.15, 1.25, 2.26, 0.14, 2.5, 0.06);
  box(scene, barn, "#fdf6e3", 1.15, 1.25, 2.26, 0.14, 2.5, 0.06);
  const cross1 = box(scene, barn, "#fdf6e3", 0, 1.25, 2.26, 3.1, 0.16, 0.05);
  cross1.rotation.z = 0.83;
  const cross2 = box(scene, barn, "#fdf6e3", 0, 1.25, 2.26, 3.1, 0.16, 0.05);
  cross2.rotation.z = -0.83;
  box(scene, barn, "#fdf6e3", -1.9, 2.5, 2.21, 0.9, 0.9, 0.06);
  box(scene, barn, "#7ec8e3", -1.9, 2.5, 2.25, 0.7, 0.7, 0.04);
  // silo
  const silo = BABYLON.MeshBuilder.CreateCylinder("silo",
    { diameter: 1.9, height: 5.2, tessellation: 14 }, scene);
  silo.position.set(4.1, 2.6, -0.6);
  silo.material = flatMaterial(scene, "#cfd8dc");
  silo.parent = barn; silo.castShadow = true;
  ball(scene, barn, "#b0bec5", 4.1, 5.25, -0.6, 1.95, 0.62);
  // hay bales
  for (const [x, z] of [[-3.6, 2.6], [-2.6, 3.3]]) {
    const hay = BABYLON.MeshBuilder.CreateCylinder("hay",
      { diameter: 1.15, height: 1.0, tessellation: 12 }, scene);
    hay.position.set(x, 0.58, z);
    hay.rotation.z = Math.PI / 2;
    hay.material = flatMaterial(scene, "#e8c84a");
    hay.parent = barn; hay.castShadow = true;
  }
  return barn;
}

export function buildMarketStall(scene) {
  const stall = new BABYLON.TransformNode("marketStall", scene);
  stall.position.set(8.8, 0, 3.6);
  stall.rotation.y = 0.5;
  box(scene, stall, "#a06a35", 0, 0.75, 0, 3.6, 0.18, 1.7);
  for (const [x, z] of [[-1.6, -0.7], [1.6, -0.7], [-1.6, 0.7], [1.6, 0.7]]) {
    box(scene, stall, "#8a5a2b", x, 1.5, z, 0.16, 3.0, 0.16);
  }
  for (let i = 0; i < 6; i++) {
    const stripe = box(scene, stall, i % 2 ? "#fdf6e3" : "#e2543e",
      -1.55 + i * 0.62, 3.15, 0, 0.64, 0.12, 2.5);
    stripe.rotation.x = 0.16;
  }
  // crates of produce
  const crateColors = ["#e23b2e", "#f07f2e", "#ffc61a", "#7bc950"];
  crateColors.forEach((hex, i) => {
    const x = -1.25 + i * 0.85;
    box(scene, stall, "#b07a3f", x, 1.05, 0.15, 0.78, 0.42, 0.78);
    for (let j = 0; j < 4; j++) {
      ball(scene, stall, hex, x - 0.18 + (j % 2) * 0.36, 1.34, 0.02 + Math.floor(j / 2) * 0.3, 0.3);
    }
  });
  box(scene, stall, "#c98d4b", 0, 2.35, 0.92, 2.2, 0.6, 0.08);
  return stall;
}

export function buildPondAndTrees(scene) {
  const root = new BABYLON.TransformNode("nature", scene);
  const pond = BABYLON.MeshBuilder.CreateCylinder("pond",
    { diameter: 5.4, height: 0.16, tessellation: 22 }, scene);
  pond.position.set(-10.6, 0.06, 6.4);
  pond.scaling.z = 0.72;
  pond.material = flatMaterial(scene, "#4fb3d9");
  pond.parent = root; pond.receiveShadow = true;
  const rim = BABYLON.MeshBuilder.CreateCylinder("pondRim",
    { diameter: 6.1, height: 0.1, tessellation: 22 }, scene);
  rim.position.set(-10.6, 0.03, 6.4);
  rim.scaling.z = 0.72;
  rim.material = flatMaterial(scene, "#e3d3ac");
  rim.parent = root; rim.receiveShadow = true;
  const treeSpots = [
    [-14.2, -10.6, 1.25], [-8.2, -11.2, 1.0], [14.2, -0.6, 1.15], [-1.5, -11.4, 1.15],
    [-14.3, -1.2, 1.05], [6.4, -11.2, 1.2], [-7.6, -11.0, 0.95], [14.3, -10.8, 1.0],
  ];
  for (const [x, z, s] of treeSpots) {
    const tree = new BABYLON.TransformNode("tree", scene);
    tree.position.set(x, 0, z);
    tree.parent = root;
    const trunk = BABYLON.MeshBuilder.CreateCylinder("trunk",
      { diameterTop: 0.32, diameterBottom: 0.5, height: 1.7, tessellation: 8 }, scene);
    trunk.position.y = 0.85;
    trunk.material = flatMaterial(scene, "#7a4a24");
    trunk.parent = tree; trunk.castShadow = true;
    ball(scene, tree, "#2f9e33", 0, 2.7 * s, 0, 2.5 * s, 0.92);
    ball(scene, tree, "#3cb54a", -0.85 * s, 2.05 * s, 0.3, 1.6 * s, 0.9);
    ball(scene, tree, "#5da244", 0.85 * s, 2.15 * s, -0.25, 1.7 * s, 0.9);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.35 + x;
      ball(scene, tree, "#e23b2e", Math.cos(a) * 1.05 * s, (2.3 + (i % 3) * 0.35) * s,
        Math.sin(a) * 1.05 * s, 0.2);
    }
  }
  // pine trees
  for (const [x, z] of [[-13.8, -4.4], [6.8, -9.4], [-12.9, 9.5]]) {
    const pine = new BABYLON.TransformNode("pine", scene);
    pine.position.set(x, 0, z);
    pine.parent = root;
    box(scene, pine, "#7a4a24", 0, 0.5, 0, 0.34, 1.0, 0.34);
    cone(scene, pine, "#2e7d46", 0, 1.9, 0, 2.1, 2.4);
    cone(scene, pine, "#359154", 0, 3.1, 0, 1.55, 2.0);
    cone(scene, pine, "#3fa35f", 0, 4.15, 0, 1.0, 1.6);
  }
  // flowers and grass tufts
  const flowerColors = ["#ff7eb6", "#ffd93d", "#ffffff", "#c39bd3", "#ff9f43"];
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 130; i++) {
    const x = -14 + rand() * 28, z = -10 + rand() * 20;
    if (x > -9.4 && x < 3.4 && z > -3.8 && z < 4.6) continue;
    if (rand() < 0.45) {
      ball(scene, root, flowerColors[i % flowerColors.length], x, 0.22, z, 0.2, 0.8);
      box(scene, root, "#4d9f3a", x, 0.1, z, 0.05, 0.22, 0.05).castShadow = false;
    } else {
      cone(scene, root, "#5da83c", x, 0.2, z, 0.34, 0.42).castShadow = false;
    }
  }
  // clouds
  const clouds = [];
  for (let i = 0; i < 6; i++) {
    const cloud = new BABYLON.TransformNode("cloud", scene);
    cloud.position.set(-22 + i * 8.5, 12.5 + (i % 3) * 1.6, -14 + (i % 2) * 9);
    cloud.parent = root;
    ball(scene, cloud, "#ffffff", 0, 0, 0, 3.6, 0.55).castShadow = false;
    ball(scene, cloud, "#ffffff", 1.9, -0.25, 0.4, 2.6, 0.55).castShadow = false;
    ball(scene, cloud, "#ffffff", -1.9, -0.3, -0.3, 2.4, 0.55).castShadow = false;
    clouds.push(cloud);
  }
  return { root, clouds };
}

export function buildFences(scene) {
  const root = new BABYLON.TransformNode("fences", scene);
  const runs = [
    { from: [-9.6, -4.3], to: [3.6, -4.3] },
    { from: [3.6, -4.3], to: [3.6, 5.2] },
    { from: [5.6, 6.4], to: [12.6, 6.4] },
    { from: [12.6, 6.4], to: [12.6, 0.6] },
  ];
  for (const run of runs) {
    const dx = run.to[0] - run.from[0], dz = run.to[1] - run.from[1];
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const posts = Math.floor(len / 1.35);
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      box(scene, root, "#a06a35", run.from[0] + dx * t, 0.42, run.from[1] + dz * t,
        0.15, 0.85, 0.15);
    }
    for (const y of [0.38, 0.68]) {
      const rail = box(scene, root, "#b07a3f",
        (run.from[0] + run.to[0]) / 2, y, (run.from[1] + run.to[1]) / 2,
        0.09, 0.13, len);
      rail.rotation.y = angle;
    }
  }
  return root;
}

// ---- Farm Day density pass: windmill, scarecrow, beehives, flower beds,
// ---- well, cart, lamps, bushes, rocks, lily pads and butterflies.
export function buildFarmDecor(scene) {
  const root = new BABYLON.TransformNode("farmDecor", scene);
  const animated = { windmillBlades: null, butterflies: [], scarecrowArm: null };

  // windmill on the north-east rise
  const mill = new BABYLON.TransformNode("windmill", scene);
  mill.position.set(12.6, 0, -8.2);
  mill.rotation.y = 0.65;
  mill.parent = root;
  const tower = BABYLON.MeshBuilder.CreateCylinder("millTower",
    { diameterTop: 1.7, diameterBottom: 2.5, height: 5.6, tessellation: 10 }, scene);
  tower.position.y = 2.8;
  tower.material = flatMaterial(scene, "#fdf6e3");
  tower.parent = mill; tower.castShadow = true;
  cone(scene, mill, "#b3541e", 0, 6.35, 0, 2.5, 1.7);
  box(scene, mill, "#7a4a24", 0, 0.95, 1.16, 0.85, 1.9, 0.12);
  box(scene, mill, "#7ec8e3", 0, 3.9, 1.02, 0.62, 0.78, 0.1);
  const blades = new BABYLON.TransformNode("windmillBlades", scene);
  blades.position.set(0, 5.35, 1.35);
  blades.parent = mill;
  for (let i = 0; i < 4; i++) {
    const blade = new BABYLON.TransformNode("blade", scene);
    blade.rotation.z = (i * Math.PI) / 2 + 0.4;
    blade.parent = blades;
    box(scene, blade, "#a06a35", 0, 1.55, 0, 0.14, 3.1, 0.08);
    box(scene, blade, "#ffffff", 0.42, 2.15, -0.05, 0.72, 1.85, 0.05);
  }
  ball(scene, blades, "#b3541e", 0, 0, 0.12, 0.5);
  animated.windmillBlades = blades;

  // scarecrow watching the rows
  const scare = new BABYLON.TransformNode("scarecrow", scene);
  scare.position.set(3.05, 0, -3.55);
  scare.rotation.y = 0.5;
  scare.parent = root;
  box(scene, scare, "#7a4a24", 0, 1.05, 0, 0.14, 2.1, 0.14);
  const scareArm = box(scene, scare, "#7a4a24", 0, 1.62, 0, 1.7, 0.12, 0.12);
  scareArm.rotation.z = 0.1;
  animated.scarecrowArm = scareArm;
  box(scene, scare, "#3d7ea6", 0, 1.32, 0, 0.72, 0.85, 0.4);
  box(scene, scare, "#e8c84a", -0.88, 1.55, 0, 0.3, 0.42, 0.3);
  box(scene, scare, "#e8c84a", 0.88, 1.72, 0, 0.3, 0.42, 0.3);
  ball(scene, scare, "#f2d492", 0, 2.12, 0, 0.56);
  const scareBrim = BABYLON.MeshBuilder.CreateCylinder("scareHat",
    { diameter: 0.95, height: 0.07, tessellation: 14 }, scene);
  scareBrim.position.y = 2.34;
  scareBrim.material = flatMaterial(scene, "#d9a83c");
  scareBrim.parent = scare;
  cone(scene, scare, "#e8c84a", 0, 2.58, 0, 0.55, 0.5);
  const crow = new BABYLON.TransformNode("crow", scene);
  crow.position.set(0.72, 1.86, 0);
  crow.parent = scare;
  ball(scene, crow, "#2b2b3a", 0, 0.16, 0, 0.34, 0.9);
  ball(scene, crow, "#2b2b3a", 0, 0.36, 0.14, 0.22);
  cone(scene, crow, "#f0a51a", 0, 0.34, 0.34, 0.1, 0.22).rotation.x = Math.PI / 2;

  // beehives by the sunflowers
  for (const [x, z] of [[-11.8, -3.2], [-10.7, -4.3]]) {
    const hive = new BABYLON.TransformNode("beehive", scene);
    hive.position.set(x, 0, z);
    hive.parent = root;
    box(scene, hive, "#a06a35", 0, 0.3, 0, 0.16, 0.6, 0.16);
    for (let i = 0; i < 3; i++) {
      box(scene, hive, i % 2 ? "#f0c94a" : "#e8b93a", 0, 0.78 + i * 0.34, 0,
        0.92 - i * 0.1, 0.34, 0.92 - i * 0.1);
    }
    cone(scene, hive, "#b3541e", 0, 2.05, 0, 1.05, 0.55);
    box(scene, hive, "#5a3d16", 0, 0.78, 0.47, 0.34, 0.16, 0.04);
  }

  // stone well with bucket
  const well = new BABYLON.TransformNode("well", scene);
  well.position.set(5.4, 0, -1.8);
  well.parent = root;
  const wellRing = BABYLON.MeshBuilder.CreateCylinder("wellRing",
    { diameter: 1.7, height: 0.95, tessellation: 12 }, scene);
  wellRing.position.y = 0.48;
  wellRing.material = flatMaterial(scene, "#9aa5ad");
  wellRing.parent = well; wellRing.castShadow = true;
  const wellWater = BABYLON.MeshBuilder.CreateCylinder("wellWater",
    { diameter: 1.42, height: 0.1, tessellation: 12 }, scene);
  wellWater.position.y = 0.92;
  wellWater.material = flatMaterial(scene, "#57b6dd");
  wellWater.parent = well;
  for (const sx of [-0.95, 0.95]) box(scene, well, "#7a4a24", sx, 1.5, 0, 0.15, 3.0, 0.15);
  const wellRoofL = box(scene, well, "#c0392b", -0.62, 3.25, 0, 1.7, 0.14, 1.9);
  wellRoofL.rotation.z = 0.55;
  const wellRoofR = box(scene, well, "#c0392b", 0.62, 3.25, 0, 1.7, 0.14, 1.9);
  wellRoofR.rotation.z = -0.55;
  box(scene, well, "#a06a35", 0, 2.72, 0, 2.0, 0.16, 0.16);
  box(scene, well, "#8a5a2b", 0, 1.95, 0, 0.5, 0.55, 0.5);

  // harvest cart with pumpkins
  const cart = new BABYLON.TransformNode("cart", scene);
  cart.position.set(-8.9, 0, 4.9);
  cart.rotation.y = 0.8;
  cart.parent = root;
  box(scene, cart, "#a06a35", 0, 0.85, 0, 2.3, 0.16, 1.5);
  for (const sz of [-0.72, 0.72]) box(scene, cart, "#b07a3f", 0, 1.18, sz, 2.3, 0.55, 0.1);
  for (const sx of [-1.12, 1.12]) box(scene, cart, "#b07a3f", sx, 1.18, 0, 0.1, 0.55, 1.5);
  for (const sx of [-0.95, 0.95]) {
    const wheel = BABYLON.MeshBuilder.CreateCylinder("cartWheel",
      { diameter: 1.05, height: 0.14, tessellation: 14 }, scene);
    wheel.position.set(sx, 0.53, 0.82);
    wheel.rotation.x = Math.PI / 2;
    wheel.material = flatMaterial(scene, "#7a4a24");
    wheel.parent = cart; wheel.castShadow = true;
    const hub = BABYLON.MeshBuilder.CreateCylinder("cartHub",
      { diameter: 0.3, height: 0.2, tessellation: 10 }, scene);
    hub.position.set(sx, 0.53, 0.82);
    hub.rotation.x = Math.PI / 2;
    hub.material = flatMaterial(scene, "#e8c84a");
    hub.parent = cart;
  }
  for (const [x, z, hex] of [[-0.6, 0.1, "#ef7d1a"], [0.25, -0.25, "#ef7d1a"],
      [0.75, 0.3, "#ffc61a"], [-0.15, 0.4, "#e23b2e"]]) {
    ball(scene, cart, hex, x, 1.32, z, 0.62, 0.82);
  }
  const handle = box(scene, cart, "#7a4a24", 1.85, 0.62, 0, 1.5, 0.11, 0.11);
  handle.rotation.z = -0.32;

  // flower beds with stone borders along the south fence
  const bedColors = ["#ff5f8f", "#ffd93d", "#ff8c42", "#c39bd3", "#ffffff", "#ff6b6b"];
  let seed = 31;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const bx of [-6.5, -2.5, 1.5]) {
    box(scene, root, "#5f3717", bx, 0.14, 8.9, 3.4, 0.28, 1.1).castShadow = false;
    for (let i = 0; i < 14; i++) {
      const x = bx - 1.5 + rand() * 3.0;
      const z = 8.9 + (rand() - 0.5) * 0.75;
      ball(scene, root, "#3e9f35", x, 0.38, z, 0.34, 0.8).castShadow = false;
      ball(scene, root, bedColors[(i + 12) % bedColors.length],
        x, 0.62, z, 0.26, 0.85).castShadow = false;
    }
    for (let i = 0; i < 9; i++) {
      ball(scene, root, "#cfd8dc", bx - 1.65 + i * 0.42, 0.16, 9.52, 0.3, 0.75)
        .castShadow = false;
    }
  }

  // bushes, rocks, mushrooms, lamp posts
  const bushSpots = [[-14.1, -6.2], [5.2, 8.6], [14.2, 4.4], [-13.6, 5.2], [7.2, -8.9], [3.9, -9.7]];
  for (const [x, z] of bushSpots) {
    ball(scene, root, "#2e8f3a", x, 0.62, z, 1.7, 0.82);
    ball(scene, root, "#3e9f35", x + 0.75, 0.48, z + 0.3, 1.2, 0.82);
    for (let i = 0; i < 4; i++) {
      ball(scene, root, "#ff5f8f", x + (rand() - 0.5) * 1.5, 0.95 + rand() * 0.4,
        z + (rand() - 0.5) * 1.2, 0.17).castShadow = false;
    }
  }
  for (const [x, z, s] of [[-12.2, 8.8, 1.1], [14.1, -4.9, 0.9], [-4.2, 9.6, 0.8], [-14.0, -4.2, 1.25]]) {
    const rock = ball(scene, root, "#aeb9c2", x, 0.42 * s, z, 1.15 * s, 0.72);
    rock.rotation.y = x * 1.7;
  }
  for (const [x, z] of [[-11.4, -6.8], [-10.9, -6.1], [6.1, -8.2]]) {
    box(scene, root, "#fdf6e3", x, 0.22, z, 0.2, 0.44, 0.2);
    cone(scene, root, "#e2543e", x, 0.62, z, 0.62, 0.45);
    ball(scene, root, "#ffffff", x + 0.14, 0.72, z + 0.1, 0.11).castShadow = false;
  }
  for (const [x, z] of [[4.9, 4.9], [-9.9, -4.9], [10.9, 9.3]]) {
    box(scene, root, "#3a3a3a", x, 1.35, z, 0.13, 2.7, 0.13);
    ball(scene, root, "#ffe9a8", x, 2.95, z, 0.46);
    cone(scene, root, "#3a3a3a", x, 3.32, z, 0.72, 0.4);
  }

  // barrels and crates by the barn door
  for (const [x, z] of [[6.2, -4.4], [6.95, -4.9], [6.55, -3.7]]) {
    const barrel = BABYLON.MeshBuilder.CreateCylinder("barrel",
      { diameterTop: 0.72, diameterBottom: 0.72, height: 1.05, tessellation: 12 }, scene);
    barrel.position.set(x, 0.53, z);
    barrel.material = flatMaterial(scene, "#a06a35");
    barrel.parent = root; barrel.castShadow = true;
    const hoop = BABYLON.MeshBuilder.CreateCylinder("barrelHoop",
      { diameter: 0.76, height: 0.1, tessellation: 12 }, scene);
    hoop.position.set(x, 0.82, z);
    hoop.material = flatMaterial(scene, "#5a3d16");
    hoop.parent = root;
  }

  // lily pads and a duck on the pond
  for (const [x, z] of [[-11.8, 5.6], [-9.6, 7.3], [-10.4, 6.1]]) {
    const pad = BABYLON.MeshBuilder.CreateCylinder("lilyPad",
      { diameter: 0.85, height: 0.06, tessellation: 12 }, scene);
    pad.position.set(x, 0.17, z);
    pad.material = flatMaterial(scene, "#3e9f35");
    pad.parent = root;
  }
  ball(scene, root, "#ff9ecb", -11.8, 0.34, 5.6, 0.3, 0.8);
  const duck = new BABYLON.TransformNode("duck", scene);
  duck.position.set(-9.9, 0.16, 6.6);
  duck.rotation.y = -0.8;
  duck.parent = root;
  ball(scene, duck, "#ffffff", 0, 0.22, 0, 0.62, 0.82);
  ball(scene, duck, "#ffffff", 0, 0.52, 0.3, 0.36);
  cone(scene, duck, "#f0a51a", 0, 0.48, 0.56, 0.2, 0.3).rotation.x = Math.PI / 2;
  animated.duck = duck;

  // butterflies over the flower beds
  const wingColors = ["#ff9ecb", "#7ec8f7", "#ffd93d", "#c39bd3"];
  for (let i = 0; i < 5; i++) {
    const bf = new BABYLON.TransformNode("butterfly", scene);
    bf.position.set(-6 + i * 2.4, 1.5, 8.2);
    bf.parent = root;
    const wingL = box(scene, bf, wingColors[i % 4], -0.17, 0, 0, 0.34, 0.03, 0.26);
    const wingR = box(scene, bf, wingColors[i % 4], 0.17, 0, 0, 0.34, 0.03, 0.26);
    wingL.castShadow = wingR.castShadow = false;
    animated.butterflies.push({ node: bf, wingL, wingR, phase: i * 1.7,
      homeX: -6 + i * 2.4, homeZ: 8.2 - (i % 2) * 1.6 });
  }
  return animated;
}

export function animateDecor(animated, dt, time) {
  if (animated.windmillBlades) animated.windmillBlades.rotation.z += dt * 0.55;
  if (animated.scarecrowArm) {
    animated.scarecrowArm.rotation.z = 0.1 + Math.sin(time * 1.3) * 0.05;
  }
  if (animated.duck) {
    animated.duck.position.y = 0.16 + Math.sin(time * 2.1) * 0.045;
    animated.duck.rotation.y = -0.8 + Math.sin(time * 0.35) * 0.55;
  }
  for (const bf of animated.butterflies) {
    bf.phase += dt;
    bf.node.position.x = bf.homeX + Math.sin(bf.phase * 0.7) * 1.7;
    bf.node.position.z = bf.homeZ + Math.cos(bf.phase * 0.53) * 1.3;
    bf.node.position.y = 1.45 + Math.sin(bf.phase * 2.6) * 0.35;
    bf.node.rotation.y = Math.cos(bf.phase * 0.7) * 1.2;
    const flap = Math.sin(bf.phase * 17) * 0.85;
    bf.wingL.rotation.z = flap;
    bf.wingR.rotation.z = -flap;
  }
}

// ---- production village: farmhouse, coop, bakery, dairy, jam kitchen, loom,
// ---- delivery truck, dirt roads, golden wheat field and floating ready icons.
export function emojiIcon(scene, emoji, x, y, z, size = 1.15) {
  const tex = new BABYLON.DynamicTexture("icon" + emoji, { width: 160, height: 160 }, scene, true);
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, 160, 160);
  ctx.beginPath();
  ctx.arc(80, 80, 72, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,248,230,0.95)";
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = "#8a5a2b";
  ctx.stroke();
  ctx.font = "92px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(emoji, 80, 86);
  tex.update();
  tex.hasAlpha = true;
  const mat = new BABYLON.StandardMaterial("iconMat" + emoji, scene);
  mat.diffuseTexture = tex;
  mat.emissiveColor = new BABYLON.Color3(1, 1, 1);
  mat.disableLighting = true;
  mat.useAlphaFromDiffuseTexture = true;
  const plane = BABYLON.MeshBuilder.CreatePlane("readyIcon",
    { width: size, height: size }, scene);
  plane.position.set(x, y, z);
  plane.material = mat;
  plane.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
  return plane;
}

function gabledHouse(scene, root, x, z, ry, wallHex, roofHex, w, h, d, doorHex = "#7a4a24") {
  const house = new BABYLON.TransformNode("house", scene);
  house.position.set(x, 0, z);
  house.rotation.y = ry;
  house.parent = root;
  box(scene, house, wallHex, 0, h / 2, 0, w, h, d);
  const roofL = box(scene, house, roofHex, -w * 0.27, h + w * 0.21, 0, w * 0.68, 0.22, d + 0.7);
  roofL.rotation.z = 0.62;
  const roofR = box(scene, house, roofHex, w * 0.27, h + w * 0.21, 0, w * 0.68, 0.22, d + 0.7);
  roofR.rotation.z = -0.62;
  box(scene, house, doorHex, 0, h * 0.32, d / 2 + 0.04, w * 0.24, h * 0.64, 0.09);
  for (const sx of [-w * 0.32, w * 0.32]) {
    box(scene, house, "#fdf6e3", sx, h * 0.62, d / 2 + 0.04, w * 0.2, h * 0.3, 0.07);
    box(scene, house, "#7ec8e3", sx, h * 0.62, d / 2 + 0.08, w * 0.15, h * 0.24, 0.05);
  }
  return house;
}

export function buildVillage(scene) {
  const root = new BABYLON.TransformNode("village", scene);
  const icons = {};

  // dirt roads: main street east-west, lane north to the barn
  const road = (x, z, w, d) => {
    const r = box(scene, root, "#dcbd8a", x, 0.03, z, w, 0.06, d);
    r.castShadow = false;
    return r;
  };
  road(1.5, 6.1, 25, 2.1);
  road(6.3, -0.5, 2.0, 13.5);
  road(-8.6, 1.2, 1.9, 10.5);
  for (let i = 0; i < 22; i++) {
    const x = -10.5 + i * 1.15;
    ball(scene, root, "#cbb27e", x, 0.09, 6.1 + Math.sin(i * 2.3) * 0.7, 0.34, 0.4)
      .castShadow = false;
  }

  // farmhouse with chimney and porch
  const farmhouse = gabledHouse(scene, root, -11.6, -6.6, 0.45, "#fff3d6", "#c0392b", 4.6, 3.1, 3.8);
  box(scene, farmhouse, "#9aa5ad", 1.5, 4.5, -0.8, 0.62, 1.7, 0.62);
  box(scene, farmhouse, "#a06a35", 0, 0.14, 2.6, 3.6, 0.28, 1.5);
  for (const sx of [-1.6, 1.6]) box(scene, farmhouse, "#8a5a2b", sx, 1.05, 3.25, 0.15, 2.1, 0.15);
  const porchRoof = box(scene, farmhouse, "#c0392b", 0, 2.25, 2.7, 3.9, 0.16, 1.8);
  porchRoof.rotation.x = 0.18;
  icons.farmhouse = emojiIcon(scene, "🏠", -11.6, 6.5, -6.6);

  // chicken coop with ramp
  const coop = gabledHouse(scene, root, 25.5, -3.6, -0.7, "#fdf6e3", "#2e8f86", 2.6, 1.9, 2.2);
  const ramp = box(scene, coop, "#a06a35", 0, 0.45, 1.9, 0.85, 0.1, 1.9);
  ramp.rotation.x = 0.42;
  icons.coop = emojiIcon(scene, "🐔", 25.5, 3.9, -3.6);

  // bakery with striped awning and chimney smoke stack
  const bakery = gabledHouse(scene, root, -12.3, 1.4, 1.15, "#ffe0b8", "#8e5a2b", 3.9, 2.9, 3.3);
  box(scene, bakery, "#9aa5ad", -1.2, 4.15, -0.7, 0.55, 1.5, 0.55);
  for (let i = 0; i < 5; i++) {
    const stripe = box(scene, bakery, i % 2 ? "#fdf6e3" : "#e2543e",
      -1.35 + i * 0.68, 2.15, 2.05, 0.7, 0.1, 1.15);
    stripe.rotation.x = 0.4;
  }
  icons.bakery = emojiIcon(scene, "🍞", -12.3, 5.1, 1.4);

  // dairy with milk churns
  const dairy = gabledHouse(scene, root, 13.3, -4.6, -1.1, "#e3f2fd", "#3d7ea6", 3.7, 2.8, 3.2);
  for (const [x, z] of [[-2.3, 1.6], [-2.3, 0.6], [-2.3, -0.4]]) {
    const churn = BABYLON.MeshBuilder.CreateCylinder("churn",
      { diameterTop: 0.5, diameterBottom: 0.66, height: 1.05, tessellation: 12 }, scene);
    churn.position.set(x, 0.53, z);
    churn.material = flatMaterial(scene, "#cfd8dc");
    churn.parent = dairy; churn.castShadow = true;
  }
  icons.dairy = emojiIcon(scene, "🥛", 13.3, 4.9, -4.6);

  // jam kitchen, berry-red roof
  const jam = gabledHouse(scene, root, -4.9, -8.3, 0.12, "#ffe3ec", "#c2185b", 3.6, 2.7, 3.1);
  for (let i = 0; i < 3; i++) {
    const jar = BABYLON.MeshBuilder.CreateCylinder("jamJar",
      { diameter: 0.42, height: 0.58, tessellation: 10 }, scene);
    jar.position.set(2.15, 0.3, -0.8 + i * 0.8);
    jar.material = flatMaterial(scene, "#ff3b5c");
    jar.parent = jam; jar.castShadow = true;
  }
  icons.jamKitchen = emojiIcon(scene, "🍓", -4.9, 4.8, -8.3);

  // loom shed with yarn balls
  const loom = gabledHouse(scene, root, 1.8, -8.6, -0.08, "#ede0f5", "#6a4a9e", 3.5, 2.6, 3.0);
  for (const [x, z, hex] of [[2.1, 0.7, "#ff9ecb"], [2.1, -0.1, "#7ec8f7"], [2.1, -0.9, "#ffd93d"]]) {
    ball(scene, loom, hex, x, 0.36, z, 0.68);
  }
  icons.loom = emojiIcon(scene, "🧶", 1.8, 4.6, -8.6);

  // delivery truck by the market stall
  const truck = new BABYLON.TransformNode("deliveryTruck", scene);
  truck.position.set(11.6, 0, 5.9);
  truck.rotation.y = Math.PI / 2;
  truck.parent = root;
  box(scene, truck, "#e8a13a", 0, 1.25, -0.9, 2.0, 1.9, 3.1);
  box(scene, truck, "#fdf6e3", 0, 1.32, -0.9, 2.06, 1.15, 3.16);
  box(scene, truck, "#c0392b", 0, 0.95, 1.55, 1.9, 1.35, 1.7);
  box(scene, truck, "#7ec8e3", 0, 1.32, 2.18, 1.6, 0.62, 0.5);
  box(scene, truck, "#5a3d16", 0, 0.42, 2.42, 1.95, 0.3, 0.18);
  for (const [x, z] of [[-0.95, 1.55], [0.95, 1.55], [-0.95, -1.6], [0.95, -1.6]]) {
    const wheel = BABYLON.MeshBuilder.CreateCylinder("truckWheel",
      { diameter: 0.85, height: 0.3, tessellation: 14 }, scene);
    wheel.position.set(x, 0.43, z);
    wheel.rotation.z = Math.PI / 2;
    wheel.material = flatMaterial(scene, "#2b2b3a");
    wheel.parent = truck; wheel.castShadow = true;
    const hub = BABYLON.MeshBuilder.CreateCylinder("truckHub",
      { diameter: 0.36, height: 0.34, tessellation: 10 }, scene);
    hub.position.set(x, 0.43, z);
    hub.rotation.z = Math.PI / 2;
    hub.material = flatMaterial(scene, "#cfd8dc");
    hub.parent = truck;
  }
  // crates that appear in the bed as orders are loaded
  const truckCrates = [];
  const crateSpots = [
    [-0.5, -1.9], [0.5, -1.9], [-0.5, -1.05], [0.5, -1.05], [-0.5, -0.2], [0.5, -0.2],
    [-0.5, -1.5], [0.5, -1.5], [0, -0.65],
  ];
  const crateGoods = ["#ef7d1a", "#e23b2e", "#ffc61a", "#7bc950", "#ff3b5c",
    "#f07f2e", "#ffd93d", "#e8c84a", "#ff9ecb"];
  crateSpots.forEach(([x, z], i) => {
    const crate = new BABYLON.TransformNode("truckCrate", scene);
    crate.position.set(x, i < 6 ? 2.42 : 3.18, z);
    crate.parent = truck;
    box(scene, crate, "#b07a3f", 0, 0, 0, 0.88, 0.62, 0.78);
    ball(scene, crate, crateGoods[i], -0.2, 0.42, 0.1, 0.36);
    ball(scene, crate, crateGoods[(i + 3) % crateGoods.length], 0.22, 0.42, -0.12, 0.34);
    crate.setEnabled(false);
    truckCrates.push(crate);
  });
  icons.truck = emojiIcon(scene, "🚚", 11.6, 4.6, 5.9);

  // golden wheat field, north-west corner
  let seed = 97;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {
    const x = -13.6 + rand() * 4.6;
    const z = -9.6 + rand() * 2.6;
    const stalkMesh = BABYLON.MeshBuilder.CreateCylinder("wheatStalk",
      { diameterTop: 0.03, diameterBottom: 0.06, height: 1.25, tessellation: 5 }, scene);
    stalkMesh.position.set(x, 0.62, z);
    stalkMesh.rotation.z = (rand() - 0.5) * 0.24;
    stalkMesh.material = flatMaterial(scene, "#e8c84a");
    stalkMesh.parent = root;
    cone(scene, root, "#f0d060", x, 1.42, z, 0.24, 0.55).castShadow = false;
  }

  // pig pen and sheep pen fences with mud and hay
  const pen = (cx, cz, w, d, groundHex) => {
    const g = box(scene, root, groundHex, cx, 0.05, cz, w, 0.1, d);
    g.castShadow = false;
    const posts = [];
    for (let x = cx - w / 2; x <= cx + w / 2 + 0.01; x += 1.15) {
      posts.push([x, cz - d / 2], [x, cz + d / 2]);
    }
    for (let z = cz - d / 2 + 1.15; z < cz + d / 2; z += 1.15) {
      posts.push([cx - w / 2, z], [cx + w / 2, z]);
    }
    for (const [x, z] of posts) box(scene, root, "#a06a35", x, 0.4, z, 0.14, 0.8, 0.14);
    for (const y of [0.34, 0.62]) {
      box(scene, root, "#b07a3f", cx, y, cz - d / 2, w, 0.11, 0.08);
      box(scene, root, "#b07a3f", cx, y, cz + d / 2, w, 0.11, 0.08);
      box(scene, root, "#b07a3f", cx - w / 2, y, cz, 0.08, 0.11, d);
      box(scene, root, "#b07a3f", cx + w / 2, y, cz, 0.08, 0.11, d);
    }
  };
  pen(-8.2, -6.2, 4.6, 3.4, "#8a6a4a");
  // east pasture for the livestock, dirt path from the farmyard
  pen(21.5, 0.8, 14.5, 12.5, "#8fd45e");
  const pasturePath = box(scene, root, "#dcbd8a", 15.6, 0.04, 3.4, 4.6, 0.08, 1.9);
  pasturePath.castShadow = false;
  const trough = box(scene, root, "#7a4a24", 18.2, 0.32, 5.2, 2.6, 0.5, 0.9);
  trough.castShadow = true;
  box(scene, root, "#57c4e8", 18.2, 0.6, 5.2, 2.4, 0.12, 0.7);
  ball(scene, root, "#e8c84a", 24.6, 0.5, 4.8, 1.7, 0.62);
  ball(scene, root, "#e8c84a", 17.6, 0.5, -3.8, 1.5, 0.62);
  pen(12.1, 1.9, 4.2, 3.6, "#a8d97a");
  const mud = BABYLON.MeshBuilder.CreateCylinder("mudPuddle",
    { diameter: 2.2, height: 0.08, tessellation: 16 }, scene);
  mud.position.set(-8.6, 0.12, -6.4);
  mud.material = flatMaterial(scene, "#6b4a2f");
  mud.parent = root;
  const hayPile = ball(scene, root, "#e8c84a", 12.9, 0.42, 2.9, 1.25, 0.62);
  hayPile.castShadow = true;

  return { root, icons, truck, truckCrates,
    setTruckLoad(count) {
      truckCrates.forEach((crate, i) => crate.setEnabled(i < count));
    } };
}

export function animateIcons(icons, time) {
  let i = 0;
  for (const icon of Object.values(icons)) {
    icon.position.y += Math.sin(time * 2.2 + i * 1.3) * 0.0016;
    const s = 1 + Math.sin(time * 2.2 + i * 1.3) * 0.045;
    icon.scaling.set(s, s, 1);
    i++;
  }
}
