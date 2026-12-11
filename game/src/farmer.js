// The farmer: a low-poly character with a straw hat and a tool that swings
// and lands where it is aimed, plus walk bob and squash-and-stretch feel.
import { flatMaterial } from "./crops.js";

function part(scene, parent, hex, x, y, z, w, h, d) {
  const b = BABYLON.MeshBuilder.CreateBox("farmerPart", { width: w, height: h, depth: d }, scene);
  b.position.set(x, y, z);
  b.material = flatMaterial(scene, hex);
  b.parent = parent;
  b.castShadow = true;
  return b;
}

export function buildFarmer(scene) {
  const root = new BABYLON.TransformNode("farmer", scene);
  const body = new BABYLON.TransformNode("farmerBody", scene);
  body.parent = root;

  const legL = part(scene, body, "#3d5a99", -0.17, 0.42, 0, 0.26, 0.84, 0.3);
  const legR = part(scene, body, "#3d5a99", 0.17, 0.42, 0, 0.26, 0.84, 0.3);
  legL.setPivotPoint(new BABYLON.Vector3(0, 0.42, 0));
  legR.setPivotPoint(new BABYLON.Vector3(0, 0.42, 0));
  part(scene, body, "#5a3d16", -0.17, 0.07, 0.07, 0.3, 0.14, 0.46);
  part(scene, body, "#5a3d16", 0.17, 0.07, 0.07, 0.3, 0.14, 0.46);
  part(scene, body, "#e2543e", 0, 1.22, 0, 0.78, 0.82, 0.46);          // shirt
  part(scene, body, "#3d5a99", 0, 0.98, 0.24, 0.6, 0.5, 0.05);          // overalls bib
  const armL = part(scene, body, "#e2543e", -0.52, 1.28, 0, 0.24, 0.78, 0.26);
  const armR = part(scene, body, "#e2543e", 0.52, 1.28, 0, 0.24, 0.78, 0.26);
  armL.setPivotPoint(new BABYLON.Vector3(0, 0.36, 0));
  armR.setPivotPoint(new BABYLON.Vector3(0, 0.36, 0));
  const handL = part(scene, body, "#f2c184", -0.52, 0.82, 0, 0.22, 0.2, 0.24);
  const handR = part(scene, body, "#f2c184", 0.52, 0.82, 0, 0.22, 0.2, 0.24);

  const head = BABYLON.MeshBuilder.CreateSphere("head", { diameter: 0.66, segments: 14 }, scene);
  head.position.set(0, 1.98, 0);
  head.material = flatMaterial(scene, "#f2c184");
  head.parent = body;
  head.castShadow = true;
  const nose = BABYLON.MeshBuilder.CreateSphere("nose", { diameter: 0.14, segments: 8 }, scene);
  nose.position.set(0, 1.94, 0.34);
  nose.material = flatMaterial(scene, "#e8a86b");
  nose.parent = body;
  for (const sx of [-0.14, 0.14]) {
    const eye = BABYLON.MeshBuilder.CreateSphere("eye", { diameter: 0.09, segments: 8 }, scene);
    eye.position.set(sx, 2.06, 0.3);
    eye.material = flatMaterial(scene, "#2b1c0e");
    eye.parent = body;
  }
  const brim = BABYLON.MeshBuilder.CreateCylinder("hatBrim",
    { diameter: 1.15, height: 0.07, tessellation: 16 }, scene);
  brim.position.set(0, 2.24, 0);
  brim.material = flatMaterial(scene, "#e8c84a");
  brim.parent = body; brim.castShadow = true;
  const crown = BABYLON.MeshBuilder.CreateCylinder("hatCrown",
    { diameterTop: 0.52, diameterBottom: 0.66, height: 0.42, tessellation: 14 }, scene);
  crown.position.set(0, 2.46, 0);
  crown.material = flatMaterial(scene, "#f0d060");
  crown.parent = body; crown.castShadow = true;
  const band = BABYLON.MeshBuilder.CreateCylinder("hatBand",
    { diameter: 0.68, height: 0.13, tessellation: 14 }, scene);
  band.position.set(0, 2.3, 0);
  band.material = flatMaterial(scene, "#b3541e");
  band.parent = body;

  // Tool in the right hand: hoe by default, swapped for watering can / basket.
  const toolPivot = new BABYLON.TransformNode("toolPivot", scene);
  toolPivot.position.set(0.52, 0.86, 0.1);
  toolPivot.parent = body;
  const tools = {};
  const hoe = new BABYLON.TransformNode("hoe", scene);
  hoe.parent = toolPivot;
  const hoeHandle = BABYLON.MeshBuilder.CreateCylinder("hoeHandle",
    { diameter: 0.09, height: 1.5, tessellation: 7 }, scene);
  hoeHandle.position.set(0, -0.35, 0.35);
  hoeHandle.rotation.x = 0.7;
  hoeHandle.material = flatMaterial(scene, "#a06a35");
  hoeHandle.parent = hoe; hoeHandle.castShadow = true;
  part(scene, hoe, "#9aa5ad", 0, -0.92, 0.82, 0.42, 0.3, 0.07);
  tools.hoe = hoe;

  const can = new BABYLON.TransformNode("wateringCan", scene);
  can.parent = toolPivot;
  const canBody = BABYLON.MeshBuilder.CreateCylinder("canBody",
    { diameter: 0.52, height: 0.55, tessellation: 12 }, scene);
  canBody.position.set(0.12, -0.42, 0.3);
  canBody.material = flatMaterial(scene, "#4fb3d9");
  canBody.parent = can; canBody.castShadow = true;
  const spout = BABYLON.MeshBuilder.CreateCylinder("canSpout",
    { diameterTop: 0.09, diameterBottom: 0.16, height: 0.75, tessellation: 8 }, scene);
  spout.position.set(0.12, -0.5, 0.78);
  spout.rotation.x = 1.05;
  spout.material = flatMaterial(scene, "#3a93b8");
  spout.parent = can;
  tools.can = can;

  const basket = new BABYLON.TransformNode("basket", scene);
  basket.parent = toolPivot;
  const basketBody = BABYLON.MeshBuilder.CreateCylinder("basketBody",
    { diameterTop: 0.72, diameterBottom: 0.52, height: 0.5, tessellation: 12 }, scene);
  basketBody.position.set(0.1, -0.45, 0.35);
  basketBody.material = flatMaterial(scene, "#c98d4b");
  basketBody.parent = basket; basketBody.castShadow = true;
  for (const [x, z, hex] of [[-0.05, 0.25, "#e23b2e"], [0.28, 0.42, "#ffc61a"], [0.08, 0.52, "#f07f2e"]]) {
    const fruit = BABYLON.MeshBuilder.CreateSphere("fruit", { diameter: 0.3, segments: 10 }, scene);
    fruit.position.set(x, -0.16, z);
    fruit.material = flatMaterial(scene, hex);
    fruit.parent = basket;
  }
  tools.basket = basket;

  return {
    root, body, legL, legR, armL, armR, handL, handR, toolPivot, tools,
    swing: 0, walkPhase: 0, squash: 0,
    setTool(name) {
      for (const key of Object.keys(tools)) tools[key].setEnabled(key === name);
    },
  };
}

export function animateFarmer(farmer, dt, moving) {
  if (moving) farmer.walkPhase += dt * 11;
  const swing = Math.sin(farmer.walkPhase);
  const amp = moving ? 0.62 : 0;
  farmer.legL.rotation.x = swing * amp;
  farmer.legR.rotation.x = -swing * amp;
  farmer.armL.rotation.x = -swing * amp * 0.8;
  farmer.body.position.y = moving ? Math.abs(Math.cos(farmer.walkPhase)) * 0.09 : 0;
  if (farmer.swing > 0 || farmer.frozenSwing != null) {
    if (farmer.frozenSwing == null) {
      farmer.swing = Math.max(0, farmer.swing - dt * 2.6);
    }
    const t = 1 - (farmer.frozenSwing ?? farmer.swing);
    const arc = Math.sin(t * Math.PI);
    farmer.armR.rotation.x = -2.1 * arc + 0.25;
    farmer.toolPivot.rotation.x = -1.5 * arc;
    farmer.body.rotation.x = 0.34 * arc;
    farmer.squash = arc;
  } else {
    farmer.armR.rotation.x = swing * amp * 0.8;
    farmer.toolPivot.rotation.x = 0;
    farmer.body.rotation.x = 0;
    farmer.squash = Math.max(0, farmer.squash - dt * 5);
  }
  const sq = 1 - farmer.squash * 0.08;
  farmer.body.scaling.set(2 - sq > 1.08 ? 1.08 : 1 + farmer.squash * 0.05, sq, 1);
}
