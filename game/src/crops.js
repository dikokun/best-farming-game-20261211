// Crop catalogue and growth-stage meshes: five crops that trade time against money,
// each readable at a glance from sprout to harvest.

export const CROPS = {
  wheat:     { name: "Wheat",     icon: "🌾", seedCost: 6,  sellPrice: 16, growDays: 2, color: "#e8c84a", leaf: "#7bc950" },
  carrot:    { name: "Carrot",    icon: "🥕", seedCost: 9,  sellPrice: 26, growDays: 3, color: "#f07f2e", leaf: "#4d9f3a" },
  tomato:    { name: "Tomato",    icon: "🍅", seedCost: 14, sellPrice: 44, growDays: 4, color: "#e23b2e", leaf: "#3e8f35" },
  sunflower: { name: "Sunflower", icon: "🌻", seedCost: 20, sellPrice: 68, growDays: 5, color: "#ffc61a", leaf: "#5da244" },
  pumpkin:   { name: "Pumpkin",   icon: "🎃", seedCost: 30, sellPrice: 110, growDays: 6, color: "#ef7d1a", leaf: "#4d8f2f" },
  corn:      { name: "Corn",      icon: "🌽", seedCost: 16, sellPrice: 52, growDays: 4, color: "#ffd93d", leaf: "#4d9f3a" },
  strawberry:{ name: "Strawberry",icon: "🍓", seedCost: 24, sellPrice: 84, growDays: 5, color: "#ff3b5c", leaf: "#3e8f35" },
};
export const CROP_KEYS = Object.keys(CROPS);

const matCache = new Map();
export function flatMaterial(scene, hex) {
  if (!matCache.has(hex)) {
    const m = new BABYLON.StandardMaterial("mat" + hex, scene);
    m.diffuseColor = BABYLON.Color3.FromHexString(hex);
    m.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);
    matCache.set(hex, m);
  }
  return matCache.get(hex);
}

function ball(scene, parent, hex, x, y, z, d, sy = 1) {
  const s = BABYLON.MeshBuilder.CreateSphere("part", { diameter: d, segments: 10 }, scene);
  s.position.set(x, y, z);
  s.scaling.y = sy;
  s.material = flatMaterial(scene, hex);
  s.parent = parent;
  s.castShadow = true;
  return s;
}

function cone(scene, parent, hex, x, y, z, d, h) {
  const c = BABYLON.MeshBuilder.CreateCylinder("part",
    { diameterTop: 0.02, diameterBottom: d, height: h, tessellation: 8 }, scene);
  c.position.set(x, y, z);
  c.material = flatMaterial(scene, hex);
  c.parent = parent;
  c.castShadow = true;
  return c;
}

function stalk(scene, parent, hex, x, z, h, lean = 0) {
  const s = BABYLON.MeshBuilder.CreateCylinder("stalk",
    { diameterTop: 0.05, diameterBottom: 0.09, height: h, tessellation: 6 }, scene);
  s.position.set(x, h / 2, z);
  s.rotation.z = lean;
  s.material = flatMaterial(scene, hex);
  s.parent = parent;
  s.castShadow = true;
  return s;
}

// Stage 0 sprout, 1 young, 2 growing, 3 mature and ready to harvest.
export function buildCropMesh(scene, cropKey, stage) {
  const crop = CROPS[cropKey];
  const root = new BABYLON.TransformNode("crop_" + cropKey, scene);
  const spots = [[-0.28, -0.28], [0.28, -0.24], [0, 0.05], [-0.26, 0.3], [0.3, 0.3]];
  if (stage === 0) {
    for (const [x, z] of spots) {
      cone(scene, root, crop.leaf, x, 0.14, z, 0.2, 0.3);
      ball(scene, root, "#a8e063", x, 0.3, z, 0.14);
    }
    return root;
  }
  const h = [0, 0.55, 0.95, 1.25][stage];
  for (const [x, z] of spots) {
    stalk(scene, root, crop.leaf, x, z, h, (x * 0.35));
    ball(scene, root, crop.leaf, x, h * 0.72, z, 0.34 + stage * 0.1, 0.75);
    if (stage >= 2 && cropKey === "wheat") {
      cone(scene, root, crop.color, x, h + 0.22, z, 0.24, 0.55);
    }
    if (stage === 3) {
      if (cropKey === "tomato") {
        ball(scene, root, crop.color, x + 0.2, h * 0.82, z + 0.12, 0.4);
        ball(scene, root, crop.color, x - 0.18, h * 0.6, z - 0.1, 0.34);
        ball(scene, root, crop.color, x + 0.05, h * 0.98, z - 0.14, 0.32);
      } else if (cropKey === "sunflower") {
        const face = BABYLON.MeshBuilder.CreateCylinder("face",
          { diameter: 0.68, height: 0.12, tessellation: 14 }, scene);
        face.position.set(x, h + 0.18, z);
        face.rotation.x = Math.PI / 2.6;
        face.material = flatMaterial(scene, crop.color);
        face.parent = root; face.castShadow = true;
        ball(scene, root, "#7a4a16", x, h + 0.24, z + 0.07, 0.3, 0.55);
      } else if (cropKey === "corn") {
        const cob = BABYLON.MeshBuilder.CreateCylinder("cob",
          { diameterTop: 0.16, diameterBottom: 0.24, height: 0.62, tessellation: 9 }, scene);
        cob.position.set(x + 0.14, h * 0.78, z + 0.08);
        cob.rotation.z = -0.35;
        cob.material = flatMaterial(scene, crop.color);
        cob.parent = root; cob.castShadow = true;
      } else if (cropKey === "strawberry") {
        ball(scene, root, crop.color, x + 0.18, h * 0.55, z + 0.12, 0.3, 1.15);
        ball(scene, root, crop.color, x - 0.16, h * 0.42, z - 0.1, 0.26, 1.15);
        ball(scene, root, "#ffffff", x + 0.05, h * 0.72, z - 0.14, 0.18);
      } else if (cropKey === "carrot") {
        cone(scene, root, crop.color, x, 0.16, z, 0.3, 0.42);
      } else if (cropKey === "pumpkin") {
        ball(scene, root, crop.color, x * 1.25, 0.3, z * 1.25, 0.62, 0.78);
        stalk(scene, root, "#4d8f2f", x * 1.25, z * 1.25, 0.72);
      }
    }
  }
  if (stage === 3 && cropKey === "pumpkin") {
    ball(scene, root, crop.color, 0, 0.38, 0.1, 0.85, 0.8);
  }
  return root;
}

export function growthStage(plot) {
  if (!plot.crop) return -1;
  const frac = plot.growth / CROPS[plot.crop].growDays;
  if (frac >= 1) return 3;
  if (frac >= 0.62) return 2;
  if (frac >= 0.3) return 1;
  return 0;
}
