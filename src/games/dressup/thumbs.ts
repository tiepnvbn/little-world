import * as THREE from "three";
import { buildHead, buildItem, disposeTree } from "./dollModel";
import type { Friend, WearItem } from "./wardrobe";

// Shown at up to 80 css px: 256 keeps them sharp on a 3x phone screen.
const SIZE = 256;
const cache = new Map<string, string>();

const key = (i: WearItem, f: Friend) => `${f.id}:${i.id}`;

/** A small offscreen renderer with a light and a camera; null when there is no WebGL. */
function openStudio(friend: Friend) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch {
    return null;
  }
  renderer.setSize(SIZE, SIZE, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfffaf4, 0xffe6d6, 2.5));
  const sun = new THREE.DirectionalLight(0xfff4e8, 1.25);
  sun.position.set(-2.5, 4, 5);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  // One head for every hairstyle, hat and pair of glasses.
  let head: THREE.Group | null = null;

  return {
    draw(item: WearItem): string {
      const group = new THREE.Group();
      const thing = buildItem(item, friend);
      group.add(thing);
      const onHead = item.slot === "hair" || item.slot === "hat" || item.slot === "glasses";
      if (onHead) group.add((head ??= buildHead(friend)));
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
      cache.set(key(item, friend), url);

      scene.remove(group);
      disposeTree(thing);
      return url;
    },
    close() {
      if (head) disposeTree(head);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/**
 * Pictures for the wardrobe buttons, drawn from the same 3D shapes the friend
 * wears (so they always match, in the friend's colours). They are drawn one at
 * a time with a pause in between, so the game keeps answering taps; `onPicture`
 * hears about each one. Returns a function that stops the work.
 */
export function drawThumbs(items: WearItem[], friend: Friend, onPicture: (id: string, url: string) => void): () => void {
  const todo: WearItem[] = [];
  for (const i of items) {
    const hit = cache.get(key(i, friend));
    if (hit) onPicture(i.id, hit);
    else todo.push(i);
  }
  let studio: ReturnType<typeof openStudio> = null;
  let timer = 0;
  const step = () => {
    studio ??= openStudio(friend);
    const item = todo.shift();
    if (studio && item) onPicture(item.id, studio.draw(item));
    if (studio && todo.length) timer = window.setTimeout(step, 16);
    else stop();
  };
  const stop = () => {
    clearTimeout(timer);
    studio?.close();
    studio = null;
  };
  // Drawn after the first paint so the scene shows up first.
  if (todo.length) timer = window.setTimeout(step, 50);
  return stop;
}
