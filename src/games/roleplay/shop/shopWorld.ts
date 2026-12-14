import * as THREE from "three";
import { tagPart, type TapModel } from "@/games/vocab/TapScene";
import { ball, box, cyl, finish, mat, thing, WOOD, DARK_WOOD, WHITE, type V3 } from "@/games/vocab/shapes";
import { ART, cone, crate } from "@/games/vocab/market/market";
import { buildBody, type BodyLook } from "@/games/vocab/body/bodyModel";

/**
 * The role-play supermarket: one shop floor (8 × 6, x -4..4, z -3..3) with
 * fruit and veg along the back wall, a fridge and a bakery rack along the left
 * wall, and the checkout at the front right. The child's character walks
 * where the floor is tapped and pushes a cart that fills up.
 *
 * Tags: each shelf item is tagged with its word id, the shop floor "floor",
 * and the counter, till and cashier "checkout".
 */

const AVATAR_SCALE = 0.3;
const WALK_SPEED = 1.9;
/** The open floor the character may walk on. */
const AREA = { minX: -3.0, maxX: 3.6, minZ: -1.75, maxZ: 2.7 };
/** The checkout counter, which the character walks around, not through. */
const COUNTER = { minX: 2.1, maxX: 3.2, minZ: 0.35, maxZ: 2.45 };

export const START: V3 = [-2.6, 0, 2.3];
const CHECKOUT_SPOT = { at: [1.7, 0, 1.2] as V3, face: Math.PI / 2 };

/** Where the character stands to take each thing, and which way it faces. */
const SPOTS: Record<string, { at: V3; face: number }> = {};

export interface ShopWorld {
  /** Builds the scene; stable, so the 3D view only builds it once. */
  build(): TapModel;
  setLook(look: BodyLook): void;
  /** Walks to a floor point (clamped to the open floor). */
  walkTo(p: THREE.Vector3, then?: () => void): void;
  walkToItem(id: string, then: () => void): void;
  walkToCheckout(then: () => void): void;
  addToCart(id: string): void;
  isWalking(): boolean;
}

/** Little versions of the shop's things, for inside the cart. */
function mini(id: string): THREE.Object3D {
  const g = new THREE.Group();
  switch (id) {
    case "apple":
      ball(g, 0.12, 0xe53935, [0, 0, 0]);
      break;
    case "orange":
      ball(g, 0.13, 0xfb8c00, [0, 0, 0]);
      break;
    case "tomato":
      ball(g, 0.11, 0xd32f2f, [0, 0, 0], [1, 0.8, 1]);
      break;
    case "banana":
      {
        const b = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 14, 1.8), mat(0xffd54f));
        b.rotation.set(Math.PI / 2, 0, 0.6);
        g.add(b);
      }
      break;
    case "carrot":
      cone(g, 0.05, 0.36, 0xff7043, [0, 0, 0], [0, 0, Math.PI / 2]);
      break;
    case "watermelon":
      ball(g, 0.2, 0x2e7d32, [0, 0.05, 0], [1.25, 0.95, 1]);
      break;
    case "milk":
      box(g, [0.16, 0.3, 0.14], WHITE, [0, -0.1, 0]);
      box(g, [0.165, 0.07, 0.145], 0x1e88e5, [0, 0.12, 0]);
      break;
    case "juice":
      cyl(g, 0.07, 0.08, 0.3, 0xffa726, [0, -0.1, 0]);
      break;
    case "cheese":
      box(g, [0.24, 0.14, 0.16], 0xffca28, [0, -0.05, 0]);
      break;
    case "eggs":
      box(g, [0.3, 0.08, 0.18], 0xbcaaa4, [0, -0.05, 0]);
      for (let i = 0; i < 3; i++) ball(g, 0.05, 0xfff3e0, [-0.09 + i * 0.09, 0.05, 0], [1, 1.3, 1]);
      break;
    case "bread":
      ball(g, 0.14, 0xd7a35f, [0, 0, 0], [1.3, 0.75, 1]);
      break;
    case "cookies":
      box(g, [0.24, 0.22, 0.12], 0xe53935, [0, -0.08, 0]);
      break;
    default:
      ball(g, 0.1, 0x9e9e9e, [0, 0, 0]);
  }
  return g;
}

export function createShopWorld(initialLook: BodyLook): ShopWorld {
  let look = initialLook;
  // Live objects of the current scene (rebuilt if the 3D view rebuilds).
  let avatar: THREE.Group | null = null;
  let avatarBody: THREE.Object3D | null = null;
  let cart: THREE.Group | null = null;
  const inCart: string[] = [];
  const pos = new THREE.Vector3(...START);
  let facing = Math.PI; // towards the back of the shop
  let route: { points: THREE.Vector3[]; face?: number; then?: () => void } | null = null;
  let t = 0;

  function makeAvatarBody() {
    const body = buildBody(look);
    // The character is not a word here: untag it so taps go to the floor behind.
    body.root.traverse((o) => {
      delete o.userData.part;
      delete o.userData.partAt;
    });
    body.root.scale.setScalar(AVATAR_SCALE);
    body.root.position.y = 1.69 * AVATAR_SCALE;
    return body.root;
  }

  function placeCartItem(id: string, i: number) {
    if (!cart) return;
    const m = mini(id);
    const spots: V3[] = [[-0.15, 0.62, -0.25], [0.15, 0.62, 0.0], [-0.12, 0.64, 0.25]];
    m.position.set(...spots[i % spots.length]);
    cart.add(m);
  }

  function sync() {
    if (!avatar || !cart) return;
    avatar.position.copy(pos);
    avatar.rotation.y = facing;
    const fwd = new THREE.Vector3(Math.sin(facing), 0, Math.cos(facing));
    cart.position.copy(pos).addScaledVector(fwd, 0.62);
    cart.rotation.y = facing + Math.PI;
  }

  /** Keeps a point on the open floor and out of the counter. */
  function clampToFloor(p: THREE.Vector3) {
    const q = p.clone();
    q.y = 0;
    q.x = THREE.MathUtils.clamp(q.x, AREA.minX, AREA.maxX);
    q.z = THREE.MathUtils.clamp(q.z, AREA.minZ, AREA.maxZ);
    if (q.x > COUNTER.minX - 0.35 && q.z > COUNTER.minZ - 0.35 && q.z < COUNTER.maxZ + 0.35) {
      // In front of the counter: stop at its side, or go behind it when tapped there.
      if (q.x < (COUNTER.minX + COUNTER.maxX) / 2 || q.z <= COUNTER.maxZ) q.x = COUNTER.minX - 0.4;
    }
    return q;
  }

  /** Goes round the counter instead of through it. */
  function routeTo(target: THREE.Vector3) {
    const pts: THREE.Vector3[] = [];
    const crosses =
      Math.max(pos.x, target.x) > COUNTER.minX - 0.35 &&
      Math.min(pos.z, target.z) < COUNTER.maxZ + 0.35 &&
      Math.max(pos.z, target.z) > COUNTER.minZ - 0.35 &&
      (pos.x > COUNTER.maxX || target.x > COUNTER.maxX);
    if (crosses) pts.push(new THREE.Vector3(COUNTER.minX - 0.4, 0, COUNTER.minZ - 0.5));
    pts.push(target);
    return pts;
  }

  return {
    build() {
      const root = new THREE.Group();
      // Floor (tappable) and walls.
      const floor = box(root, [8, 0.15, 6], 0xeef1f3, [0, -0.15, 0]);
      tagPart(floor, "floor");
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 6; j++) if ((i + j) % 2) tagPart(box(root, [1, 0.005, 1], 0xdfe5ea, [-3.5 + i, 0, -2.5 + j]), "floor");
      box(root, [8, 3.0, 0.12], 0xfff3e0, [0, -0.15, -3.06]);
      box(root, [0.12, 3.0, 6.12], 0xe3f2fd, [-4.06, -0.15, -0.06]);
      box(root, [4.0, 0.45, 0.05], 0x66bb6a, [-0.4, 2.15, -2.98]);
      box(root, [0.05, 0.45, 3.0], 0x42a5f5, [-3.98, 2.15, -0.4]);

      // Back wall: fruit and vegetables.
      box(root, [6.6, 0.7, 0.9], WOOD, [-0.4, 0, -2.5]);
      const produce: [string, number][] = [["apple", -3.0], ["banana", -1.7], ["orange", -0.4], ["carrot", 0.9], ["tomato", 2.2]];
      for (const [id, x] of produce) {
        crate(root, [1.1, 0.8], [x, 0.7, -2.5]);
        thing(root, id, ART[id as "apple"], [x, 0.78, -2.5], id === "tomato" || id === "carrot" ? Math.PI / 2 : 0);
        SPOTS[id] = { at: [x, 0, -1.6], face: Math.PI };
      }
      crate(root, [1.4, 1.0], [3.3, 0, -2.4]);
      thing(root, "watermelon", ART.watermelon, [3.3, 0.08, -2.4]);
      SPOTS.watermelon = { at: [3.2, 0, -1.6], face: Math.PI };

      // Left wall: fridge (milk, juice, cheese, eggs) and a bakery rack (bread, cookies).
      const fz = -0.85;
      box(root, [0.06, 2.0, 2.4], WHITE, [-3.97, 0, fz]);
      for (const s of [-1.2, 1.2]) box(root, [0.8, 2.0, 0.08], 0xb0bec5, [-3.6, 0, fz + s]);
      box(root, [0.85, 0.12, 2.48], 0x90caf9, [-3.6, 2.0, fz]);
      box(root, [0.8, 0.5, 2.4], 0xb0bec5, [-3.6, 0, fz]);
      for (const y of [0.5, 1.2]) box(root, [0.75, 0.05, 2.4], 0xeceff1, [-3.6, y, fz]);
      thing(root, "milk", ART.milk, [-3.55, 1.25, fz - 0.95], Math.PI / 2);
      thing(root, "juice", ART.juice, [-3.55, 1.25, fz + 0.35], Math.PI / 2);
      thing(root, "cheese", ART.cheese, [-3.6, 0.55, fz - 0.55], Math.PI / 2);
      thing(root, "eggs", ART.eggs, [-3.55, 0.55, fz + 0.6], Math.PI / 2);
      SPOTS.milk = { at: [-2.9, 0, fz - 0.7], face: -Math.PI / 2 };
      SPOTS.juice = { at: [-2.9, 0, fz + 0.6], face: -Math.PI / 2 };
      SPOTS.cheese = { at: [-2.9, 0, fz - 0.5], face: -Math.PI / 2 };
      SPOTS.eggs = { at: [-2.9, 0, fz + 0.6], face: -Math.PI / 2 };

      const bz = 1.45;
      box(root, [0.7, 0.5, 1.9], DARK_WOOD, [-3.62, 0, bz]);
      box(root, [0.7, 0.06, 1.9], WOOD, [-3.62, 0.5, bz]);
      box(root, [0.7, 0.06, 1.9], WOOD, [-3.62, 1.2, bz]);
      for (const s of [-0.95, 0.95]) box(root, [0.7, 1.26, 0.06], DARK_WOOD, [-3.62, 0, bz + s]);
      const bread = thing(root, "bread", ART.bread, [-3.6, 1.26, bz]);
      bread.scale.set(1, 1, 0.75);
      const cookies = thing(root, "cookies", ART.cookies, [-3.55, 0.56, bz]);
      cookies.scale.set(1, 1, 0.75);
      SPOTS.bread = { at: [-2.9, 0, bz], face: -Math.PI / 2 };
      SPOTS.cookies = { at: [-2.9, 0, bz], face: -Math.PI / 2 };

      // Checkout: counter, belt, till and cashier.
      const counter = new THREE.Group();
      box(counter, [1.1, 0.9, 2.1], 0x5c6bc0, [2.65, 0, 1.4]);
      box(counter, [0.8, 0.04, 1.3], 0x37474f, [2.6, 0.9, 1.75]);
      const till = new THREE.Group();
      till.position.set(2.65, 0.9, 0.75);
      till.rotation.y = -Math.PI / 2;
      ART.cashRegister(till);
      counter.add(till);
      const cashier = new THREE.Group();
      cashier.position.set(3.5, 0, 0.9);
      cashier.rotation.y = -Math.PI / 3;
      ART.cashier(cashier);
      counter.add(cashier);
      root.add(tagPart(counter, "checkout"));

      // The child's character and cart.
      avatar = new THREE.Group();
      avatarBody = makeAvatarBody();
      avatar.add(avatarBody);
      root.add(avatar);
      cart = new THREE.Group();
      ART.shoppingCart(cart);
      cart.scale.setScalar(0.62);
      root.add(cart);
      inCart.forEach(placeCartItem);
      sync();

      const model = finish(root);
      model.update = (dt) => {
        t += dt;
        if (!avatar || !avatarBody) return;
        let moving = false;
        if (route) {
          const next = route.points[0];
          const d = next.clone().sub(pos);
          d.y = 0;
          const dist = d.length();
          if (dist < 0.03) {
            route.points.shift();
            if (!route.points.length) {
              const done = route;
              route = null;
              if (done.face !== undefined) facing = done.face;
              done.then?.();
            }
          } else {
            moving = true;
            const step = Math.min(dist, WALK_SPEED * dt);
            pos.addScaledVector(d.normalize(), step);
            // Turn smoothly towards where we are going.
            const want = Math.atan2(d.x, d.z);
            let diff = want - facing;
            diff = Math.atan2(Math.sin(diff), Math.cos(diff));
            facing += diff * Math.min(1, dt * 10);
          }
        }
        sync();
        // A little hop while walking, a gentle sway while standing.
        avatarBody.position.y = 1.69 * AVATAR_SCALE + (moving ? Math.abs(Math.sin(t * 12)) * 0.06 : 0);
        avatarBody.rotation.z = moving ? Math.sin(t * 12) * 0.06 : Math.sin(t * 1.5) * 0.02;
      };
      return model;
    },

    setLook(next) {
      look = next;
      if (!avatar || !avatarBody) return;
      avatar.remove(avatarBody);
      avatarBody.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      avatarBody = makeAvatarBody();
      avatar.add(avatarBody);
    },

    walkTo(p, then) {
      route = { points: routeTo(clampToFloor(p)), then };
    },
    walkToItem(id, then) {
      const spot = SPOTS[id];
      if (!spot) return then();
      route = { points: routeTo(new THREE.Vector3(...spot.at)), face: spot.face, then };
    },
    walkToCheckout(then) {
      route = { points: routeTo(new THREE.Vector3(...CHECKOUT_SPOT.at)), face: CHECKOUT_SPOT.face, then };
    },
    addToCart(id) {
      if (inCart.includes(id)) return;
      inCart.push(id);
      placeCartItem(id, inCart.length - 1);
    },
    isWalking: () => route !== null,
  };
}
