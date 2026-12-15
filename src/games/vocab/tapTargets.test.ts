import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { box, finish, thing } from "./shapes";
import { pickHit } from "./TapScene";

/** A big table with a small cup on it, seen from the front and above (taps aim at cup height). */
function scene() {
  const root = new THREE.Group();
  thing(root, "table", (g) => box(g, [2, 0.5, 1], 0xffffff, [0, 0, 0]));
  thing(root, "cup", (g) => box(g, [0.2, 0.2, 0.2], 0xffffff, [0, 0, 0]), [0.3, 0.5, 0], 0);
  const model = finish(root, { cup: 1.5 });
  root.updateMatrixWorld(true);
  return model;
}

function tap(x: number, z: number) {
  const model = scene();
  const ray = new THREE.Raycaster(new THREE.Vector3(x, 5.65, z + 3), new THREE.Vector3(0, -5, -3).normalize());
  const hit = pickHit(ray.intersectObjects(model.targets, false), ray.ray);
  return hit && model.partOf(hit);
}

describe("small things are easy to tap", () => {
  it("draws small things bigger when asked", () => {
    const cup = scene().meshesOf("cup")[0];
    expect(new THREE.Box3().setFromObject(cup).getSize(new THREE.Vector3()).x).toBeCloseTo(0.3);
  });

  it("picks the cup when the tap lands on it or just next to it", () => {
    expect(tap(0.3, 0)).toBe("cup");
    expect(tap(0.55, 0)).toBe("cup");
  });

  it("still picks the table away from the cup", () => {
    expect(tap(-0.7, 0)).toBe("table");
  });
});
