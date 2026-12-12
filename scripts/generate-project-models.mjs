import { mkdir, writeFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// GLTFExporter uses FileReader to assemble the binary buffer in browsers.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const material = (color, roughness = 0.58, metalness = 0.05) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const finish = {
  navy: material('#174862'), jade: material('#1a4839'), black: material('#202329'),
  graphite: material('#383b41', 0.47, 0.24), rubber: material('#24262a', 0.92),
  brass: material('#c18b3f', 0.32, 0.68), copper: material('#bd8846', 0.48, 0.4),
  steel: material('#aebac2', 0.24, 0.7), pale: material('#e5e6dc'),
  sage: material('#79a692', 0.38), amber: material('#d8ab61', 0.35),
  brick: material('#a75e42', 0.9), soil: material('#3d271e', 1),
  red: material('#a54635'), blue: material('#3d6690'), sand: material('#b99d7f', 0.95),
};
const plainBox = new THREE.BoxGeometry(1, 1, 1);
const geometries = new Map();

function mesh(parent, geometry, surface, x, y, z) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

function box(parent, x, y, z, width, height, depth, surface, radius = 0) {
  let geometry = plainBox;
  if (radius) {
    const key = [width, height, depth, radius].join(',');
    if (!geometries.has(key)) geometries.set(key, new RoundedBoxGeometry(width, height, depth, 2, radius));
    geometry = geometries.get(key);
  }
  const object = mesh(parent, geometry, surface, x, y, z);
  if (geometry === plainBox) object.scale.set(width, height, depth);
  return object;
}

function cylinder(parent, x, y, z, radius, height, surface, sides = 32) {
  const key = `cylinder-${sides}`;
  if (!geometries.has(key)) geometries.set(key, new THREE.CylinderGeometry(1, 1, 1, sides));
  const object = mesh(parent, geometries.get(key), surface, x, y, z);
  object.scale.set(radius, height, radius);
  return object;
}

function wire(parent, points, material, thickness = 0.024) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  return mesh(parent, new THREE.TubeGeometry(curve, 40, thickness, 7, false), material, 0, 0, 0);
}

function group(parent, x, y, z, name) {
  const object = new THREE.Group();
  object.name = name;
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

function chip(parent, x, y, z, width, depth, pins = 8) {
  const part = group(parent, x, y, z, 'Integrated circuit');
  box(part, 0, 0.032, 0, width, 0.064, depth, finish.black, 0.012);
  for (let i = 0; i < pins; i++) {
    const step = (i + 0.5) * width / pins - width / 2;
    for (const side of [-1, 1]) box(part, step, 0.012, side * (depth / 2 + 0.029), width / pins * 0.5, 0.025, 0.081, finish.steel);
  }
  cylinder(part, -width * 0.35, 0.066, depth * 0.32, 0.024, 0.004, finish.graphite, 10);
}

function board(parent, x, y, z, w, d, surface, count = 10) {
  const part = group(parent, x, y, z, 'Controller board');
  box(part, 0, 0, 0, w, 0.08, d, surface, 0.037);
  for (const side of [-1, 1]) {
    const row = side * d * 0.36;
    box(part, 0, 0.11, row, w * 0.76, 0.14, 0.145, finish.black, 0.025);
    for (let i = 0; i < count; i++) {
      const pos = (i + 0.5) * w * 0.72 / count - w * 0.36;
      box(part, pos, 0.192, row, 0.048, 0.024, 0.05, finish.copper);
    }
    for (const edge of [-1, 1]) {
      cylinder(part, edge * w * 0.43, 0.048, side * d * 0.42, 0.064, 0.016, finish.brass, 20);
      cylinder(part, edge * w * 0.43, 0.061, side * d * 0.42, 0.029, 0.012, finish.black, 14);
    }
  }
  chip(part, w * 0.04, 0.041, 0, w * 0.39, d * 0.31);
  box(part, -w * 0.45, 0.14, d * 0.07, w * 0.17, 0.2, d * 0.29, finish.steel, 0.025);
  box(part, -w * 0.542, 0.14, d * 0.07, 0.018, 0.09, d * 0.19, finish.black);
  for (let i = 0; i < 5; i++) {
    const offset = (i - 2) * w * 0.11;
    box(part, offset, 0.044, d * 0.235, w * 0.074, 0.01, 0.016, finish.copper);
    box(part, offset, 0.05, -d * 0.24, 0.07, 0.035, 0.045, i === 4 ? finish.sage : finish.pale, 0.006);
  }
  return part;
}

function probe(parent, x, y, z) {
  const part = group(parent, x, y, z, 'Soil moisture probe');
  const shape = new THREE.Shape();
  shape.moveTo(-0.24, -0.45);
  shape.lineTo(0.24, -0.45);
  shape.lineTo(0.24, 0.70);
  shape.lineTo(0.024, 1.02);
  shape.lineTo(-0.24, 0.72);
  shape.closePath();
  const blade = mesh(part, new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: false }), finish.graphite, 0, 0, 0);
  blade.rotation.x = Math.PI / 2;
  box(part, 0, 0.043, -0.33, 0.43, 0.08, 0.27, finish.pale, 0.028);
  for (const side of [-1, 1]) box(part, 0.1 * side, 0.009, 0.29, 0.042, 0.014, 0.68, finish.copper, 0.004);
  return part;
}

function astra() {
  const model = new THREE.Group();
  model.name = 'ASTRA engineering illustration';
  board(model, -1.06, 0.10, -0.53, 2.30, 1.55, finish.navy);
  const valve = group(model, 1.24, 0.08, 0.08, 'Solenoid valve');
  box(valve, 0, 0.32, 0, 1.07, 0.54, 0.73, finish.brass, 0.13);
  for (const side of [-1, 1]) {
    const coupler = cylinder(valve, side * 0.54, 0.32, 0, 0.265, 0.36, finish.brass, 6);
    coupler.rotation.z = Math.PI / 2;
    const opening = cylinder(valve, side * 0.733, 0.32, 0, 0.158, 0.015, finish.black);
    opening.rotation.z = Math.PI / 2;
  }
  box(valve, 0, 0.84, 0, 0.65, 0.63, 0.57, finish.black, 0.072);
  cylinder(valve, 0, 1.18, 0, 0.17, 0.11, finish.steel, 6);
  const moisture = probe(model, -0.76, 0.08, 0.89);
  moisture.rotation.y = -Math.PI * 0.14;
  box(model, 0.63, 0.13, -1.02, 0.53, 0.26, 0.40, finish.blue, 0.046);
  box(model, 1.02, 0.085, -1.02, 0.25, 0.17, 0.42, finish.jade, 0.034);
  for (const z of [-1.13, -0.94]) cylinder(model, 1.02, 0.182, z, 0.065, 0.035, finish.steel, 16);
  wire(model, [[-1.59, 0.19, -1.04], [-1.02, 0.54, -1.33], [0.01, 0.36, -1.16], [0.65, 0.24, -0.97]], finish.amber);
  wire(model, [[0.96, 0.16, -1.06], [1.78, 0.38, -0.84], [1.84, 0.62, -0.16], [1.44, 0.81, 0.06]], finish.red);
  wire(model, [[-1.69, 0.19, 0.04], [-1.86, 0.32, 0.62], [-1.26, 0.20, 0.44], [-0.91, 0.14, 0.58]], finish.black);
  return model;
}

function kavach() {
  const model = new THREE.Group();
  model.name = 'Aarogya Kavach wearable illustration';
  const wristband = group(model, -0.38, 0, 0, 'Wearable');
  wristband.rotation.y = -0.22;
  const ring = new THREE.Shape();
  ring.absellipse(0, 1.15, 1.09, 1.11, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absellipse(0, 1.15, 0.93, 0.94, 0, Math.PI * 2, true);
  ring.holes.push(hole);
  mesh(wristband, new THREE.ExtrudeGeometry(ring, {
    depth: 0.55, bevelEnabled: true, bevelSize: 0.043, bevelThickness: 0.044,
    bevelSegments: 3, curveSegments: 36,
  }), finish.rubber, 0, 0, -0.275);
  box(wristband, 0, 2.16, 0.011, 1.65, 0.29, 0.90, finish.graphite, 0.138);
  box(wristband, 0, 2.32, 0.011, 1.48, 0.08, 0.79, finish.black, 0.038);
  box(wristband, 0.73, 2.16, 0.42, 0.33, 0.07, 0.11, finish.steel, 0.033);
  box(wristband, -0.36, 2.366, 0.026, 0.36, 0.009, 0.077, finish.sage, 0.004);
  for (const offset of [-0.12, 0, 0.12]) cylinder(wristband, 0.42 + offset, 2.370, 0.05, 0.027, 0.009, finish.graphite, 12);
  box(wristband, -0.79, 0.32, 0, 0.2, 0.20, 0.65, finish.graphite, 0.08).rotation.z = -0.63;
  const sensor = board(model, 1.28, 0.085, 0.53, 0.91, 1.14, finish.jade, 5);
  sensor.rotation.y = -0.30;
  return model;
}

function soilsense() {
  const model = new THREE.Group();
  model.name = 'SoilSense bench illustration';
  const vessel = group(model, -0.64, 0, 0, 'Soil sample');
  const points = [[0, 0], [.68, 0], [.73, .06], [.89, 1.14], [.94, 1.21], [.93, 1.29], [.80, 1.29], [.74, .17], [0, .17]];
  mesh(vessel, new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 56), finish.brick, 0, 0, 0);
  cylinder(vessel, 0, 1.09, 0, 0.777, 0.09, finish.soil, 56);
  for (let i = 0; i < 31; i++) {
    const angle = i * 2.39996;
    const radius = 0.725 * Math.sqrt((i + 0.5) / 31);
    const rock = box(vessel, Math.cos(angle) * radius, 1.132, Math.sin(angle) * radius, 0.06, 0.04, 0.041, i % 5 === 0 ? finish.sand : finish.soil, 0.013);
    rock.rotation.y = angle;
  }
  const fork = probe(vessel, 0.16, 1.89, 0.05);
  fork.rotation.x = Math.PI / 2;
  box(model, 1.18, 0.097, 0.22, 1.33, 0.16, 1.08, finish.pale, 0.061);
  const controller = board(model, 1.16, 0.27, 0.26, 0.93, 0.63, finish.navy, 4);
  controller.rotation.y = -0.14;
  for (const [index, surface] of [finish.red, finish.amber, finish.black].entries()) {
    const z = -0.055 + index * 0.057;
    wire(model, [[-0.48 + index * 0.06, 2.275, z], [-0.10 + index * 0.04, 2.32, z], [0.60, 1.87, z - 0.12], [0.96, 0.54, z + 0.07], [1.39, 0.40, z + 0.11]], surface, 0.019);
  }
  return model;
}

const directory = new URL('../public/models/', import.meta.url);
await mkdir(directory, { recursive: true });
const exporter = new GLTFExporter();
for (const [name, build] of Object.entries({ astra, 'aarogya-kavach': kavach, soilsense })) {
  const data = Buffer.from(await exporter.parseAsync(build(), { binary: true }));
  await writeFile(new URL(`${name}.glb`, directory), data);
  console.log(`${name}.glb: ${Math.round(data.byteLength / 1024)} KB`);
}