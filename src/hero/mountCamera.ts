/* hero/mountCamera.ts: the three.js part of the hero. Loaded only on wide screens, only after
   the page has drawn, so the rest of the site does not pay for it. */

import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { addTask, removeTask } from "../lib/ticker";
import { createCamera } from "./cameraModel";

/**
 * Build the scene inside `host`. Call turn(angle) to rotate the model, dispose() to stop.
 * Returns null when WebGL is not available.
 */
export function mountCamera(
  host: HTMLElement,
  stage: HTMLElement,
): { turn: (angle: number) => void; dispose: () => void } | null {
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL: the CSS camera stays
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.4;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 80);

  const VIEW_DIR = new T.Vector3(-0.6, 0.32, 0.74).normalize();
  const FILL = 0.66; // the model fits inside this share, so the margin holds while it turns

  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  room.dispose();

  scene.add(new T.HemisphereLight(0xd8e3eb, 0x252327, 1.7));
  const key = new T.DirectionalLight(0xe8f0ff, 5);
  key.position.set(-3, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -6;
  key.shadow.camera.right = 6;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -6;
  key.shadow.bias = -0.001;
  scene.add(key);
  const rim = new T.DirectionalLight(0xe2c4a4, 3);
  rim.position.set(4, 2, -3);
  scene.add(rim);
  const fillLight = new T.DirectionalLight(0xcad8f0, 2);
  fillLight.position.set(-3, 0, -2);
  scene.add(fillLight);

  const model = createCamera();

  /* frame the whole model with a margin, and keep that margin when the box changes size */
  const box = new T.Box3().setFromObject(model);
  const center = box.getCenter(new T.Vector3());
  const halfDiag = box.getSize(new T.Vector3()).length() * 0.5;

  /* turn the model around its own centre, so it pivots in place */
  const pivot = new T.Group();
  model.position.sub(center);
  pivot.position.copy(center);
  pivot.add(model);
  scene.add(pivot);

  const corners: T.Vector3[] = [];
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1])
        corners.push(new T.Vector3(x ? box.max.x : box.min.x, y ? box.max.y : box.min.y, z ? box.max.z : box.min.z));
  const probe = new T.Vector3();

  function frameModel(): void {
    let dist = halfDiag * 3;
    for (let pass = 0; pass < 4; pass++) {
      camera.position.copy(center).addScaledVector(VIEW_DIR, dist);
      camera.lookAt(center);
      camera.updateMatrixWorld();
      camera.updateProjectionMatrix();
      let reach = 0;
      for (const corner of corners) {
        probe.copy(corner).project(camera);
        reach = Math.max(reach, Math.abs(probe.x), Math.abs(probe.y));
      }
      if (reach < 0.001) break;
      dist *= reach / FILL;
    }
    camera.position.copy(center).addScaledVector(VIEW_DIR, dist);
    camera.lookAt(center);
    camera.near = Math.max(0.1, dist - halfDiag * 2);
    camera.far = dist + halfDiag * 4;
    camera.updateProjectionMatrix();
  }

  const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: 0.28 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.08;
  floor.receiveShadow = true;
  scene.add(floor);

  /* ---------- size ---------- */
  let dirty = true;
  let visible = true;

  function resize(): void {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    frameModel();
    dirty = true;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  /* ---------- draw only when the picture changes ---------- */
  const turn = (angle: number) => {
    pivot.rotation.y = angle; // the full angle, so it turns all the way round
    pivot.rotation.x = Math.sin(angle) * 0.04;
    dirty = true;
  };

  const draw = () => {
    if (!visible || document.hidden || !dirty) return;
    dirty = false;
    renderer.render(scene, camera);
  };
  addTask(draw);

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) dirty = true;
    },
    { rootMargin: "120px 0px 120px 0px" },
  );
  io.observe(stage);

  resize();
  dirty = true;
  stage.classList.add("has-3d");
  host.classList.add("is-ready");

  const dispose = () => {
    io.disconnect();
    ro.disconnect();
    removeTask(draw);
    stage.classList.remove("has-3d");
    host.classList.remove("is-ready");
    scene.traverse((obj) => {
      const mesh = obj as T.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as T.Material | T.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    });
    env.texture.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { turn, dispose };
}
