/* hero/cameraModel.ts: builds the 3D camera model from https://github.com/jude4/the-camera
   Model by jude4. The repo states no licence, so ask the author before publishing this.
   Ported to TypeScript. Returns a THREE.Group.
   Units: about 3.5 wide, 2.4 tall, 3.5 long (lens to back). */

import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Vec3 = [number, number, number];

export function createCamera(): T.Group {
  const root = new T.Group();

  /* ---------- materials ---------- */
  const metal = new T.MeshStandardMaterial({ color: 0x101215, metalness: 0.36, roughness: 0.43 });

  const noiseCanvas = document.createElement("canvas");
  noiseCanvas.width = 128;
  noiseCanvas.height = 128;
  const noiseCtx = noiseCanvas.getContext("2d")!;
  const image = noiseCtx.createImageData(128, 128);
  let seed = 19;
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 80 + (seed % 110);
    image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
    image.data[i + 3] = 255;
  }
  noiseCtx.putImageData(image, 0, 0);
  const grain = new T.CanvasTexture(noiseCanvas);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.repeat.set(5, 5);

  const rubber = new T.MeshStandardMaterial({ color: 0x121416, roughness: 0.88, bumpMap: grain, bumpScale: 0.018 });
  const silver = new T.MeshStandardMaterial({ color: 0x92999f, metalness: 0.95, roughness: 0.25 });
  const black = new T.MeshStandardMaterial({ color: 0x080a0d, metalness: 0.35, roughness: 0.25 });
  const glass = new T.MeshPhysicalMaterial({
    color: 0x080f19, metalness: 0.75, envMapIntensity: 0.35, roughness: 0.08,
    transmission: 0.12, transparent: true, opacity: 0.92, ior: 1.5, clearcoat: 1,
  });
  const red = new T.MeshStandardMaterial({ color: 0xbd4231, metalness: 0.65, roughness: 0.3 });
  const gold = new T.MeshStandardMaterial({ color: 0xc4a45c, metalness: 0.8 });
  const pcb = new T.MeshStandardMaterial({ color: 0x184f3e, roughness: 0.6, metalness: 0.2 });
  const screenMat = new T.MeshStandardMaterial({ color: 0x183337, roughness: 0.18, metalness: 0.6 });
  const tube = new T.MeshStandardMaterial({ color: 0x151719, metalness: 0.5, roughness: 0.35, side: T.DoubleSide });

  /* ---------- helpers ---------- */
  function part(pos: Vec3) {
    const g = new T.Group();
    g.position.fromArray(pos);
    root.add(g);
    return g;
  }
  function mesh(g: T.Group, geo: T.BufferGeometry, mat: T.Material, p?: Vec3, rot?: Vec3) {
    const m = new T.Mesh(geo, mat);
    if (p) m.position.fromArray(p);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }
  const box = (
    g: T.Group,
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    p?: Vec3,
    r = 0.06,
  ) => mesh(g, r < 0.01 ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 3, r), mat, p);
  const cyl = (g: T.Group, r: number, d: number, mat: T.Material, p?: Vec3) =>
    mesh(g, new T.CylinderGeometry(r, r, d, 64), mat, p, [Math.PI / 2, 0, 0]);
  const ring = (g: T.Group, r: number, t: number, mat: T.Material, p?: Vec3) =>
    mesh(g, new T.TorusGeometry(r, t, 8, 80), mat, p);

  function text(
    g: T.Group,
    label: string,
    w: number,
    h: number,
    p: Vec3,
    size = 48,
    color = "#d4d6d5",
  ) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 128;
    const x = c.getContext("2d")!;
    x.fillStyle = color;
    x.font = size + "px Arial";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(label, 512, 64);
    const tex = new T.CanvasTexture(c);
    return mesh(g, new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), p);
  }

  function screws(g: T.Group, positions: Vec3[]) {
    const geo = new T.CylinderGeometry(0.027, 0.027, 0.016, 10);
    geo.rotateX(Math.PI / 2);
    const im = new T.InstancedMesh(geo, silver, positions.length);
    positions.forEach((p, i) => im.setMatrixAt(i, new T.Matrix4().makeTranslation(p[0], p[1], p[2])));
    g.add(im);
  }

  /* ---------- body ---------- */
  const body = part([0, 0, 0]);
  metal.bumpMap = grain;
  metal.bumpScale = 0.004;
  box(body, 2.7, 1.72, 0.68, metal, [0, 0, -0.08], 0.17);
  for (let i = 0; i < 3; i++) {
    const port = box(body, 0.18, 0.12, 0.035, black, [1.36, -0.2 + i * 0.23, -0.03], 0.015);
    port.rotation.y = Math.PI / 2;
    const lip = box(body, 0.22, 0.16, 0.02, silver, [1.355, -0.2 + i * 0.23, -0.03], 0.02);
    lip.rotation.y = Math.PI / 2;
  }
  for (let i = 0; i < 5; i++) box(body, 0.025, 0.012, 0.13, black, [1.35, 0.54 + i * 0.035, -0.06], 0.003);
  box(body, 1.35, 0.24, 0.82, metal, [0.1, -0.85, 0]);

  /* ---------- front housing ---------- */
  const front = part([0, 0, 0.35]);
  box(front, 2.72, 1.7, 0.18, metal, [0, 0, 0], 0.13);
  text(front, "FULL FRAME", 0.36, 0.08, [0.98, 0.35, 0.105], 42);
  text(front, "5D", 0.3, 0.14, [1.02, 0.51, 0.105], 62);
  cyl(front, 0.7, 0.08, black, [0, 0, 0.12]);
  screws(front, [[-1.1, 0.65, 0.11], [1.1, 0.65, 0.11], [-1.1, -0.65, 0.11], [1.1, -0.65, 0.11]]);

  /* ---------- grip ---------- */
  const grip = part([-1.18, -0.04, 0.37]);
  box(grip, 0.65, 1.7, 0.95, rubber, [0, 0, 0], 0.23);
  for (let i = 0; i < 32; i++) box(grip, 0.014, 1.35, 0.012, metal, [-0.26 + i * 0.016, 0, 0.48], 0.004);

  /* ---------- top housing ---------- */
  const top = part([0, 0.87, 0]);
  box(top, 2.6, 0.27, 0.88, metal);
  const prismShape = new T.Shape();
  prismShape.moveTo(-0.53, 0);
  prismShape.lineTo(-0.36, 0.51);
  prismShape.quadraticCurveTo(-0.3, 0.59, -0.18, 0.59);
  prismShape.lineTo(0.3, 0.59);
  prismShape.quadraticCurveTo(0.43, 0.59, 0.48, 0.42);
  prismShape.lineTo(0.62, 0);
  prismShape.closePath();
  mesh(top, new T.ExtrudeGeometry(prismShape, {
    depth: 0.71, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, steps: 1,
  }), metal, [0, 0, -0.35]);
  box(top, 0.46, 0.06, 0.52, silver, [0.1, 0.57, 0.02]);
  box(top, 0.33, 0.025, 0.44, black, [0.1, 0.61, 0.02]);
  mesh(top, new T.CylinderGeometry(0.25, 0.25, 0.17, 40), rubber, [1.0, 0.22, 0]);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    box(top, 0.025, 0.15, 0.025, silver, [1 + Math.cos(a) * 0.25, 0.22, Math.sin(a) * 0.25], 0.003);
  }
  mesh(top, new T.CylinderGeometry(0.13, 0.13, 0.08, 32), silver, [-1.17, 0.2, 0.25]);
  box(top, 0.57, 0.025, 0.35, glass, [-0.7, 0.15, -0.12]);
  text(top, "CAMERA LAB", 0.9, 0.14, [0.12, 0.29, 0.481], 52);

  /* ---------- rear and screen ---------- */
  const rear = part([0, 0, -0.53]);
  box(rear, 2.7, 1.7, 0.19, metal, [0, 0, 0], 0.13);
  box(rear, 1.7, 1.12, 0.045, black, [0.12, -0.12, -0.12]);
  const screen = box(rear, 1.53, 0.94, 0.015, screenMat, [0.12, -0.12, -0.15]);
  screen.rotation.y = Math.PI;
  for (let i = 0; i < 5; i++) cyl(rear, 0.045, 0.03, rubber, [1.13, 0.52 - i * 0.23, -0.12]);
  cyl(rear, 0.19, 0.04, rubber, [-1, -0.3, -0.13]);
  box(rear, 0.48, 0.27, 0.16, rubber, [0.1, 0.62, -0.12]);

  /* ---------- lens mount ---------- */
  const mount = part([0, 0, 0.57]);
  ring(mount, 0.64, 0.065, silver);
  ring(mount, 0.56, 0.025, black);
  screws(mount, [[0.5, 0.32, 0.02], [-0.5, 0.32, 0.02], [0, -0.6, 0.02]]);
  for (let i = 0; i < 8; i++) cyl(mount, 0.022, 0.025, gold, [-0.25 + i * 0.07, -0.49, 0.03]);

  /* ---------- lens barrel ---------- */
  const barrel = part([0, 0, 1.27]);
  mesh(barrel, new T.CylinderGeometry(0.62, 0.58, 1.27, 72, 1, true), tube, [0, 0, 0], [Math.PI / 2, 0, 0]);
  ring(barrel, 0.62, 0.035, metal, [0, 0, 0.61]);
  box(barrel, 0.18, 0.32, 0.08, metal, [0.58, 0, 0.05]);
  text(barrel, "AF  /  MF", 0.3, 0.08, [0.44, 0.17, 0.62], 45);

  for (const [z, r] of [[1.77, 0.65], [1.1, 0.61]]) {
    const g = part([0, 0, z]);
    mesh(g, new T.CylinderGeometry(r, r, 0.28, 80, 1, true), rubber, [0, 0, 0], [Math.PI / 2, 0, 0]);
    const ribs = new T.InstancedMesh(new T.BoxGeometry(0.018, 0.018, 0.28), metal, 88);
    for (let i = 0; i < 88; i++) {
      const a = (i / 88) * Math.PI * 2;
      const transform = new T.Matrix4().compose(
        new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0),
        new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), a),
        new T.Vector3(1, 1, 1));
      ribs.setMatrixAt(i, transform);
    }
    g.add(ribs);
    ring(g, r, 0.018, black, [0, 0, 0.15]);
  }

  /* ---------- front bezel ---------- */
  const rim = part([0, 0, 1.99]);
  ring(rim, 0.65, 0.045, metal);
  ring(rim, 0.605, 0.025, red, [0, 0, -0.08]);
  ring(rim, 0.55, 0.035, black, [0, 0, 0.025]);
  text(rim, "24–105mm   1:4   L   IS USM", 0.94, 0.12, [0, 0.44, 0.06], 48);
  text(rim, "CAMERA LAB  •  Ø77", 0.8, 0.1, [0, -0.46, 0.06], 42);

  /* ---------- glass elements ---------- */
  for (let i = 0; i < 4; i++) {
    const g = part([0, 0, 1.94 - i * 0.34]);
    const radius = 0.52 - i * 0.035;
    const profile = [];
    for (let k = 0; k <= 16; k++) {
      const r = (k / 16) * radius;
      profile.push(new T.Vector2(r, 0.016 + 0.055 * (1 - Math.pow(r / radius, 2))));
    }
    for (let k = 16; k >= 0; k--) {
      const r = (k / 16) * radius;
      profile.push(new T.Vector2(r, -0.016 - 0.035 * (1 - Math.pow(r / radius, 2))));
    }
    mesh(g, new T.LatheGeometry(profile, 64), glass, [0, 0, 0], [Math.PI / 2, 0, 0]);
    ring(g, 0.52 - i * 0.035, 0.015, black);
    ring(g, 0.42 - i * 0.025, 0.005,
      new T.MeshStandardMaterial({ color: 0x43556e, metalness: 0.8, roughness: 0.1 }), [0, 0, 0.035]);
  }

  /* ---------- aperture blades ---------- */
  const aperture = part([0, 0, 1.33]);
  ring(aperture, 0.39, 0.06, metal);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const m = box(aperture, 0.26, 0.22, 0.012, black, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0], 0.03);
    m.rotation.z = a + 0.5;
  }

  /* ---------- mirror and prism ---------- */
  const mirror = part([0, 0.02, 0.15]);
  const mm = box(mirror, 0.86, 0.62, 0.035, silver);
  mm.rotation.x = -Math.PI / 4;
  box(mirror, 1, 0.05, 0.06, metal, [0, 0.27, -0.2]);

  const prism = part([0.1, 0.73, 0.05]);
  box(prism, 0.64, 0.44, 0.54, glass, [0, 0.1, 0], 0.07);
  box(prism, 0.65, 0.025, 0.58, silver, [0, -0.17, 0]);

  /* ---------- shutter and sensor ---------- */
  const shutter = part([0, 0, -0.16]);
  box(shutter, 1.1, 0.83, 0.06, black);
  for (let i = 0; i < 7; i++) box(shutter, 0.96, 0.095, 0.015, metal, [0, -0.3 + i * 0.1, 0.04], 0.008);

  const sensor = part([0, 0, -0.26]);
  box(sensor, 1.13, 0.85, 0.065, metal);
  box(sensor, 0.87, 0.58, 0.025,
    new T.MeshPhysicalMaterial({ color: 0x396c72, metalness: 0.75, roughness: 0.15, iridescence: 1 }),
    [0, 0, 0.05]);
  screws(sensor, [[-0.5, 0.35, 0.05], [0.5, 0.35, 0.05], [-0.5, -0.35, 0.05], [0.5, -0.35, 0.05]]);

  /* ---------- circuit boards ---------- */
  for (let b = 0; b < 2; b++) {
    const g = part(b ? [-0.95, 0, -0.38] : [0, 0.05, -0.38]);
    box(g, b ? 0.45 : 1.55, b ? 1.1 : 1.18, 0.04, pcb);
    box(g, 0.35, 0.35, 0.055, black, [0, 0, 0.05]);
    for (let i = 0; i < 20; i++) {
      const x = (i % 5) * (b ? 0.07 : 0.24) - (b ? 0.14 : 0.48);
      const y = Math.floor(i / 5) * 0.23 - 0.35;
      box(g, b ? 0.045 : 0.12, 0.07, 0.025, i % 3 ? black : silver, [x, y, 0.045], 0.005);
    }
    for (let i = 0; i < 10; i++) {
      box(g, 0.012, 0.9, 0.005,
        new T.MeshStandardMaterial({ color: 0xa88f53, metalness: 0.7 }),
        [(b ? -0.18 : -0.65) + i * (b ? 0.04 : 0.14), 0, 0.025], 0.001);
    }
  }

  /* ---------- small internals ---------- */
  const cable = part([0.65, -0.5, -0.22]);
  box(cable, 0.18, 0.65, 0.015,
    new T.MeshStandardMaterial({ color: 0xb77832, metalness: 0.55, roughness: 0.4 }));

  const battery = part([-1.15, -0.4, 0.02]);
  box(battery, 0.38, 0.85, 0.4, black);
  for (let i = 0; i < 3; i++) box(battery, 0.07, 0.02, 0.12, gold, [-0.12 + i * 0.12, 0.43, 0]);

  const card = part([1.12, 0, -0.18]);
  box(card, 0.35, 0.63, 0.08, metal);
  box(card, 0.27, 0.44, 0.02, black, [0, 0, 0.06]);
  for (let i = 0; i < 8; i++) box(card, 0.025, 0.09, 0.015, gold, [-0.105 + i * 0.03, 0.25, 0.06], 0.003);

  /* ---------- base ---------- */
  const base = part([0, -0.93, 0]);
  box(base, 2.6, 0.12, 0.85, metal);
  mesh(base, new T.CylinderGeometry(0.1, 0.1, 0.04, 24), silver, [0, -0.08, 0]);

  return root;
}
