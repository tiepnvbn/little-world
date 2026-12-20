import * as THREE from "three";
import { buildHead, buildItem, disposeTree } from "./dollModel";
import type { Friend, WearItem } from "./wardrobe";

// Shown at up to 80 css px: 256 keeps them sharp on a 3x phone screen.
const SIZE = 256;
const cache = new Map<string, string>();

/**
 * Pictures for the wardrobe buttons, drawn from the same 3D shapes the friend
 * wears (so they always match, in the friend's colours). One small offscreen
 * renderer draws them all, then goes away. Null when there is no WebGL.
 */
export function renderThumbs(items: WearItem[], friend: Friend): Map<string, string> | null {
  const key = (i: WearItem) => `${friend.id}:${i.id}`;
  const out = new Map<string, string>();
  const todo = items.filter((i) => {
    const hit = cache.get(key(i));
    if (hit) out.set(i.id, hit);
    return !hit;
  });
  if (!todo.length) return out;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch {
    return null;
  }
  renderer.setSize(SIZE, SIZE, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffe2c8, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(2, 4, 5);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  for (const item of todo) {
    const group = new THREE.Group();
    const onHead = item.slot === "hair" || item.slot === "hat" || item.slot === "glasses";
    if (onHead) group.add(buildHead(friend));
    group.add(buildItem(item, friend));
    // Turn a little for depth; show the back of things worn on the back.
    group.rotation.y = (item.yaw ?? 0) + (item.slot === "glasses" ? 0.25 : 0.45);
    scene.add(group);

    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z) * 0.62;
    const dist = radius / Math.tan(THREE.MathUtils.degToRad(15));
    camera.position.set(center.x, center.y + dist * 0.18, center.z + dist);
    camera.lookAt(center);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL("image/png");
    cache.set(key(item), url);
    out.set(item.id, url);

    scene.remove(group);
    disposeTree(group);
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return out;
}
