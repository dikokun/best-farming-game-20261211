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
  const grass = box(scene, root, "#6fbf45", 0, -0.55, 0, 30, 1.1, 22);
  grass.castShadow = false;
  box(scene, root, "#5da83c", 0, -1.25, 0, 31.4, 0.5, 23.4).castShadow = false;
  box(scene, root, "#8a5a2b", 0, -2.1, 0, 29, 1.4, 21).castShadow = false;
  // mown stripes
  for (let i = 0; i < 7; i++) {
    const stripe = box(scene, root, i % 2 ? "#77c84e" : "#69b741",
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
    [-12.6, -7.6, 1.25], [-9.8, -8.6, 1.0], [12.8, -1.5, 1.15], [13.2, 6.8, 1.3],
    [-13.4, 1.8, 1.05], [4.8, -8.8, 1.2], [-3.4, -9.0, 0.95], [12.4, 9.2, 1.0],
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
    ball(scene, tree, "#3e9f35", 0, 2.7 * s, 0, 2.5 * s, 0.92);
    ball(scene, tree, "#4db344", -0.85 * s, 2.05 * s, 0.3, 1.6 * s, 0.9);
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
