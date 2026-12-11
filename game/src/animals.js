// Farm animals: chickens that peck and lay eggs, a cow that gives milk,
// a goat that hops the fence line. Each trades a little daily care for steady coins.
import { flatMaterial } from "./crops.js";

function ball(scene, parent, hex, x, y, z, d, sy = 1) {
  const s = BABYLON.MeshBuilder.CreateSphere("animalPart", { diameter: d, segments: 11 }, scene);
  s.position.set(x, y, z);
  s.scaling.y = sy;
  s.material = flatMaterial(scene, hex);
  s.parent = parent;
  s.castShadow = true;
  return s;
}

function box(scene, parent, hex, x, y, z, w, h, d) {
  const b = BABYLON.MeshBuilder.CreateBox("animalPart", { width: w, height: h, depth: d }, scene);
  b.position.set(x, y, z);
  b.material = flatMaterial(scene, hex);
  b.parent = parent;
  b.castShadow = true;
  return b;
}

export function buildChicken(scene, x, z) {
  const root = new BABYLON.TransformNode("chicken", scene);
  root.position.set(x, 0, z);
  const body = ball(scene, root, "#ffffff", 0, 0.42, 0, 0.62, 0.88);
  body.scaling.z = 1.18;
  const head = new BABYLON.TransformNode("chickenHead", scene);
  head.position.set(0, 0.68, 0.34);
  head.parent = root;
  ball(scene, head, "#ffffff", 0, 0.08, 0, 0.36);
  ball(scene, head, "#e23b2e", 0, 0.3, 0, 0.2, 0.8);
  const beak = BABYLON.MeshBuilder.CreateCylinder("beak",
    { diameterTop: 0.02, diameterBottom: 0.14, height: 0.24, tessellation: 7 }, scene);
  beak.position.set(0, 0.05, 0.26);
  beak.rotation.x = Math.PI / 2;
  beak.material = flatMaterial(scene, "#f0a51a");
  beak.parent = head;
  for (const sx of [-0.11, 0.11]) ball(scene, head, "#2b1c0e", sx, 0.14, 0.15, 0.07);
  const tail = box(scene, root, "#f2ead8", 0, 0.66, -0.36, 0.3, 0.42, 0.12);
  tail.rotation.x = -0.6;
  for (const sx of [-0.14, 0.14]) box(scene, root, "#f0a51a", sx, 0.11, 0, 0.07, 0.24, 0.07);
  const egg = ball(scene, root, "#fff6e0", 0.42, 0.16, -0.3, 0.3, 1.2);
  egg.setEnabled(false);
  return { kind: "chicken", root, head, egg, home: { x, z }, phase: Math.random() * 9,
    target: null, hasProduce: false, produceIcon: "🥚", produceName: "Egg", producePrice: 9 };
}

export function buildCow(scene, x, z) {
  const root = new BABYLON.TransformNode("cow", scene);
  root.position.set(x, 0, z);
  root.rotation.y = -0.7;
  const body = box(scene, root, "#ffffff", 0, 1.15, 0, 1.05, 1.0, 1.9);
  body.scaling.y = 1;
  ball(scene, root, "#3a3a3a", 0.42, 1.35, 0.35, 0.62, 0.8);
  ball(scene, root, "#3a3a3a", -0.45, 1.1, -0.5, 0.55, 0.8);
  ball(scene, root, "#3a3a3a", 0.2, 1.62, -0.62, 0.5, 0.55);
  const head = new BABYLON.TransformNode("cowHead", scene);
  head.position.set(0, 1.45, 1.25);
  head.parent = root;
  box(scene, head, "#ffffff", 0, 0, 0, 0.72, 0.72, 0.62);
  box(scene, head, "#f4b8c1", 0, -0.2, 0.36, 0.56, 0.4, 0.2);
  for (const sx of [-0.18, 0.18]) {
    ball(scene, head, "#2b1c0e", sx, 0.12, 0.32, 0.1);
    ball(scene, head, "#d98a94", sx * 0.75, -0.2, 0.47, 0.11);
    const ear = box(scene, head, "#f4b8c1", sx * 2.5, 0.18, 0, 0.34, 0.12, 0.2);
    ear.rotation.z = sx > 0 ? -0.4 : 0.4;
    const horn = BABYLON.MeshBuilder.CreateCylinder("horn",
      { diameterTop: 0.03, diameterBottom: 0.11, height: 0.42, tessellation: 7 }, scene);
    horn.position.set(sx * 1.7, 0.48, 0);
    horn.rotation.z = sx > 0 ? -0.7 : 0.7;
    horn.material = flatMaterial(scene, "#e8dcc0");
    horn.parent = head;
  }
  ball(scene, root, "#f4b8c1", 0, 0.58, -0.45, 0.55, 0.8);
  for (const [lx, lz] of [[-0.38, 0.7], [0.38, 0.7], [-0.38, -0.7], [0.38, -0.7]]) {
    box(scene, root, "#ffffff", lx, 0.38, lz, 0.3, 0.78, 0.3);
    box(scene, root, "#3a3a3a", lx, 0.06, lz + 0.03, 0.32, 0.13, 0.36);
  }
  const tail = box(scene, root, "#ffffff", 0, 1.15, -1.05, 0.11, 0.95, 0.11);
  tail.setPivotPoint(new BABYLON.Vector3(0, 0.48, 0));
  ball(scene, root, "#3a3a3a", 0, 0.62, -1.05, 0.22);
  const pail = BABYLON.MeshBuilder.CreateCylinder("milkPail",
    { diameterTop: 0.5, diameterBottom: 0.38, height: 0.5, tessellation: 12 }, scene);
  pail.position.set(1.05, 0.25, 0.7);
  pail.material = flatMaterial(scene, "#9aa5ad");
  pail.parent = root; pail.castShadow = true;
  pail.setEnabled(false);
  return { kind: "cow", root, head, tail, egg: pail, home: { x, z }, phase: 2.4,
    target: null, hasProduce: false, produceIcon: "🥛", produceName: "Milk", producePrice: 22 };
}

export function buildGoat(scene, x, z) {
  const root = new BABYLON.TransformNode("goat", scene);
  root.position.set(x, 0, z);
  root.rotation.y = 0.9;
  box(scene, root, "#e8dcc8", 0, 0.85, 0, 0.72, 0.72, 1.3);
  const head = new BABYLON.TransformNode("goatHead", scene);
  head.position.set(0, 1.25, 0.85);
  head.parent = root;
  box(scene, head, "#e8dcc8", 0, 0, 0, 0.46, 0.5, 0.55);
  box(scene, head, "#d9c8a8", 0, -0.34, 0.24, 0.2, 0.34, 0.14);
  for (const sx of [-0.14, 0.14]) {
    ball(scene, head, "#2b1c0e", sx, 0.08, 0.28, 0.09);
    const horn = BABYLON.MeshBuilder.CreateCylinder("goatHorn",
      { diameterTop: 0.03, diameterBottom: 0.09, height: 0.5, tessellation: 7 }, scene);
    horn.position.set(sx * 1.3, 0.42, -0.12);
    horn.rotation.x = -0.55;
    horn.material = flatMaterial(scene, "#a98f5f");
    horn.parent = head;
    const ear = box(scene, head, "#d9c8a8", sx * 2.6, 0.05, 0, 0.3, 0.1, 0.16);
    ear.rotation.z = sx > 0 ? -0.5 : 0.5;
  }
  for (const [lx, lz] of [[-0.26, 0.48], [0.26, 0.48], [-0.26, -0.48], [0.26, -0.48]]) {
    box(scene, root, "#e8dcc8", lx, 0.3, lz, 0.2, 0.62, 0.2);
  }
  const tail = box(scene, root, "#e8dcc8", 0, 1.25, -0.72, 0.13, 0.45, 0.13);
  tail.rotation.x = 0.7;
  return { kind: "goat", root, head, tail, egg: null, home: { x, z }, phase: 5.1,
    target: null, hasProduce: false, produceIcon: "🧀", produceName: "Goat cheese", producePrice: 30 };
}

export function animateAnimals(animals, dt, time) {
  for (const a of animals) {
    a.phase += dt;
    // wander the pasture: pick a nearby spot, amble to it, graze, repeat
    if (!a.wander) a.wander = { tx: a.home.x, tz: a.home.z, wait: a.phase % 3 };
    const w = a.wander;
    const dx = w.tx - a.root.position.x;
    const dz = w.tz - a.root.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.25) {
      w.wait -= dt;
      if (w.wait <= 0) {
        w.tx = Math.min(27.5, Math.max(15.5, a.home.x + (Math.random() - 0.5) * 7));
        w.tz = Math.min(6.2, Math.max(-4.6, a.home.z + (Math.random() - 0.5) * 6));
        w.wait = 2 + Math.random() * 4;
      }
    } else {
      const speed = a.kind === "chicken" ? 0.85 : 0.5;
      a.root.position.x += (dx / dist) * speed * dt;
      a.root.position.z += (dz / dist) * speed * dt;
      const targetYaw = Math.atan2(dx, dz);
      let turn = targetYaw - a.root.rotation.y;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      a.root.rotation.y += turn * Math.min(1, dt * 3);
      a.root.position.y = Math.abs(Math.sin(a.phase * 7)) * 0.045;
    }
    if (a.kind === "chicken") {
      const peck = Math.max(0, Math.sin(a.phase * 2.2)) ** 3;
      a.head.rotation.x = peck * 0.85;
      a.root.position.y = Math.abs(Math.sin(a.phase * 6)) * 0.05;
      if (!a.target || Math.random() < dt * 0.08) {
        a.target = {
          x: a.home.x + (Math.random() - 0.5) * 4.4,
          z: a.home.z + (Math.random() - 0.5) * 3.4,
        };
      }
      const dx = a.target.x - a.root.position.x;
      const dz = a.target.z - a.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.15) {
        a.root.position.x += (dx / dist) * dt * 0.85;
        a.root.position.z += (dz / dist) * dt * 0.85;
        a.root.rotation.y = Math.atan2(dx, dz);
      }
    } else if (a.kind === "cow") {
      a.head.rotation.x = 0.18 + Math.sin(a.phase * 0.7) * 0.16;
      if (a.tail) a.tail.rotation.z = Math.sin(time * 2.4) * 0.45;
      a.root.position.y = Math.sin(a.phase * 1.4) * 0.015;
    } else if (a.kind === "pig") {
      a.head.rotation.x = 0.35 + Math.sin(a.phase * 1.8) * 0.2;
      a.root.position.y = Math.abs(Math.sin(a.phase * 3.2)) * 0.04;
      a.root.rotation.y = 0.6 + Math.sin(a.phase * 0.4) * 0.6;
    } else if (a.kind === "sheep") {
      a.head.rotation.x = 0.42 + Math.sin(a.phase * 0.9) * 0.25;
      a.root.position.y = Math.sin(a.phase * 1.7) * 0.02;
    } else if (a.kind === "goat") {
      const hop = Math.max(0, Math.sin(a.phase * 1.6)) ** 4;
      a.root.position.y = hop * 0.34;
      a.head.rotation.x = Math.sin(a.phase * 1.6) * 0.22;
      a.root.rotation.y = 0.9 + Math.sin(a.phase * 0.45) * 0.5;
    }
    if (a.egg) a.egg.setEnabled(a.hasProduce);
  }
}

export function buildPig(scene, x, z) {
  const root = new BABYLON.TransformNode("pig", scene);
  root.position.set(x, 0, z);
  root.rotation.y = 0.6;
  const body = ball(scene, root, "#f4a7b9", 0, 0.62, 0, 1.05, 0.85);
  body.scaling.z = 1.25;
  const head = new BABYLON.TransformNode("pigHead", scene);
  head.position.set(0, 0.72, 0.72);
  head.parent = root;
  ball(scene, head, "#f4a7b9", 0, 0, 0, 0.58);
  const snout = BABYLON.MeshBuilder.CreateCylinder("snout",
    { diameter: 0.34, height: 0.2, tessellation: 12 }, scene);
  snout.position.set(0, -0.05, 0.32);
  snout.rotation.x = Math.PI / 2;
  snout.material = flatMaterial(scene, "#e87f9c");
  snout.parent = head;
  for (const sx of [-0.13, 0.13]) {
    ball(scene, head, "#2b1c0e", sx, 0.14, 0.24, 0.09);
    const ear = box(scene, head, "#e87f9c", sx * 1.9, 0.3, -0.05, 0.22, 0.3, 0.08);
    ear.rotation.z = sx > 0 ? -0.5 : 0.5;
  }
  for (const [lx, lz] of [[-0.3, 0.42], [0.3, 0.42], [-0.3, -0.42], [0.3, -0.42]]) {
    box(scene, root, "#f4a7b9", lx, 0.2, lz, 0.24, 0.42, 0.24);
  }
  const tail = BABYLON.MeshBuilder.CreateTorus("pigTail",
    { diameter: 0.3, thickness: 0.07, tessellation: 10 }, scene);
  tail.position.set(0, 0.85, -0.72);
  tail.material = flatMaterial(scene, "#e87f9c");
  tail.parent = root;
  return { kind: "pig", root, head, tail, egg: null, home: { x, z }, phase: 1.2,
    target: null, hasProduce: false, produceIcon: "🥓", produceName: "Bacon", producePrice: 48 };
}

export function buildSheep(scene, x, z) {
  const root = new BABYLON.TransformNode("sheep", scene);
  root.position.set(x, 0, z);
  root.rotation.y = -0.9;
  ball(scene, root, "#ffffff", 0, 0.78, 0, 1.15, 0.88);
  ball(scene, root, "#f7f2e4", -0.4, 0.95, 0.3, 0.72, 0.85);
  ball(scene, root, "#f7f2e4", 0.42, 0.92, -0.28, 0.68, 0.85);
  ball(scene, root, "#ffffff", 0.1, 1.18, 0.05, 0.66, 0.8);
  const head = new BABYLON.TransformNode("sheepHead", scene);
  head.position.set(0, 0.92, 0.78);
  head.parent = root;
  box(scene, head, "#4a4a52", 0, 0, 0, 0.42, 0.48, 0.55);
  ball(scene, head, "#ffffff", 0, 0.32, -0.05, 0.44, 0.75);
  for (const sx of [-0.13, 0.13]) {
    ball(scene, head, "#ffffff", sx, 0.08, 0.28, 0.11);
    const ear = box(scene, head, "#4a4a52", sx * 2.6, 0.12, 0, 0.3, 0.1, 0.16);
    ear.rotation.z = sx > 0 ? -0.45 : 0.45;
  }
  for (const [lx, lz] of [[-0.32, 0.4], [0.32, 0.4], [-0.32, -0.4], [0.32, -0.4]]) {
    box(scene, root, "#4a4a52", lx, 0.24, lz, 0.18, 0.5, 0.18);
  }
  const wool = ball(scene, root, "#ffffff", 0.85, 0.34, 0.55, 0.55, 0.85);
  wool.setEnabled(false);
  return { kind: "sheep", root, head, tail: null, egg: wool, home: { x, z }, phase: 3.7,
    target: null, hasProduce: false, produceIcon: "🧶", produceName: "Wool", producePrice: 34 };
}
