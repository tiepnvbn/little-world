import * as THREE from "three";
import { tagPart, type TapModel } from "@/games/vocab/TapScene";
import { ball, box, cyl, finish, mat, thing, WOOD, DARK_WOOD, WHITE, type V3 } from "@/games/vocab/shapes";
import { ART, crate } from "@/games/vocab/market/market";
import { apple, bananas, carrot, cheeseWedge, orange, tomato, watermelon } from "@/games/vocab/market/produce";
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
const CHECKOUT_SPOT = { at: [1.25, 0, 1.1] as V3, face: Math.PI / 2 };

/** Where the character stands to take each thing, and which way it faces. */
const SPOTS: Record<string, { at: V3; face: number }> = {};

/**
 * How the child sees the shop: the whole shop from above, a closer camera that
 * follows the character, or through the character's eyes (hands on the cart).
 */
export type ShopView = "overview" | "follow" | "eyes";
export const SHOP_VIEWS: ShopView[] = ["overview", "follow", "eyes"];

export interface ShopWorld {
  /** Builds the scene; stable, so the 3D view only builds it once. */
  build(): TapModel;
  setLook(look: BodyLook): void;
  /** Walks to a floor point (clamped to the open floor). */
  walkTo(p: THREE.Vector3, then?: () => void): void;
  walkToItem(id: string, then: () => void): void;
  walkToCheckout(then: () => void): void;
  addToCart(id: string): void;
  /** At the checkout: lifts the shopping out of the cart onto the belt, one by one. */
  unloadToBelt(then?: () => void): void;
  /** The cashier scans this thing: it rides the belt to the till and drops into the bag. */
  scan(id: string): void;
  isWalking(): boolean;
  setView(view: ShopView): void;
}

/** Little versions of the shop's things, for inside the cart. */
function mini(id: string): THREE.Object3D {
  const g = new THREE.Group();
  switch (id) {
    case "apple":
      apple(g, 0.12, [0, -0.12, 0]);
      break;
    case "orange":
      orange(g, 0.13, [0, -0.13, 0]);
      break;
    case "tomato":
      tomato(g, 0.12, [0, -0.1, 0]);
      break;
    case "banana":
      bananas(g, 0.2, [0, -0.1, 0], 0, 3);
      break;
    case "carrot":
      carrot(g, 0.4, [0, -0.06, 0], Math.PI / 2);
      break;
    case "watermelon":
      watermelon(g, 0.22, [0, -0.12, 0]);
      break;
    case "milk":
      box(g, [0.16, 0.3, 0.14], WHITE, [0, -0.1, 0]);
      box(g, [0.165, 0.07, 0.145], 0x1e88e5, [0, 0.12, 0]);
      break;
    case "juice":
      cyl(g, 0.07, 0.08, 0.3, 0xffa726, [0, -0.1, 0]);
      break;
    case "cheese":
      cheeseWedge(g, 0.14, [0, -0.1, 0]);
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

/** An invisible box around a thing, so a tap near it still picks it (small screens). */
function hitbox(root: THREE.Object3D, id: string, size: V3, at: V3) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.set(at[0], at[1] + size[1] / 2, at[2]);
  root.add(tagPart(m, id));
}

const SKIN = 0xffd2b0;

/** The checkout belt (on the counter) runs from the far end towards the till; place 0 is next to the till. */
const BELT = { x: 2.6, y: 0.95, firstZ: 1.5, gap: 0.42, tillZ: 1.15 };
const BAG_AT = new THREE.Vector3(2.25, 0.92, 0.55);
/** Things on the belt are shown bigger than in the cart, so the child sees them go past. */
const BELT_SCALE = 1.5;
const beltSpot = (i: number) => new THREE.Vector3(BELT.x, BELT.y + 0.12, BELT.firstZ + i * BELT.gap);

export function createShopWorld(initialLook: BodyLook, initialView: ShopView = "overview"): ShopWorld {
  let look = initialLook;
  let view = initialView;
  let hands: THREE.Group | null = null;
  let shopRoot: THREE.Group | null = null;
  /** Extra turn of the head in "eyes" view, from swipes. */
  let lookYaw = 0;
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  let camReady = false;
  // Live objects of the current scene (rebuilt if the 3D view rebuilds).
  let avatar: THREE.Group | null = null;
  let avatarBody: THREE.Object3D | null = null;
  let cart: THREE.Group | null = null;
  const inCart: string[] = [];
  /** The 3D thing of each bought item, in the cart or on the belt. */
  const items = new Map<string, THREE.Object3D>();
  let onBelt = false;
  const scanned = new Set<string>();
  /** Things flying or sliding somewhere (in shop-floor space). */
  let moves: { obj: THREE.Object3D; from: THREE.Vector3; to: THREE.Vector3; hop: number; t: number; dur: number; delay: number; then?: () => void }[] = [];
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

  /** The character's hands on the cart handle, seen in "eyes" view. */
  function makeHands() {
    const g = new THREE.Group();
    const shirt = look.shirt ?? 0x4d8df7;
    for (const sx of [-1, 1]) {
      const hand = new THREE.Vector3(sx * 0.24, 1.1, 0.66);
      const shoulder = new THREE.Vector3(sx * 0.34, 1.45, 1.5);
      ball(g, 0.11, SKIN, hand.toArray() as V3, [1, 0.8, 1.1]);
      const len = hand.distanceTo(shoulder);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, len, 12), mat(shirt));
      arm.position.copy(hand).add(shoulder).multiplyScalar(0.5);
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shoulder.clone().sub(hand).normalize());
      g.add(arm);
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 10), mat(SKIN));
      wrist.position.copy(hand).lerp(shoulder, 0.12);
      wrist.quaternion.copy(arm.quaternion);
      g.add(wrist);
    }
    g.visible = view === "eyes";
    return g;
  }

  function placeCartItem(id: string, i: number) {
    if (!cart) return;
    const m = mini(id);
    const spots: V3[] = [[-0.15, 0.62, -0.25], [0.15, 0.62, 0.0], [-0.12, 0.64, 0.25]];
    m.position.set(...spots[i % spots.length]);
    items.set(id, m);
    if (onBelt && shopRoot) {
      m.scale.setScalar(BELT_SCALE);
      m.position.copy(beltSpot(inCart.filter((x, j) => j < i && !scanned.has(x)).length));
      m.visible = !scanned.has(id);
      shopRoot.add(m);
    } else cart.add(m);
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
        hitbox(root, id, [1.2, 0.75, 1.0], [x, 0.7, -2.45]);
        SPOTS[id] = { at: [x, 0, -1.1], face: Math.PI };
      }
      crate(root, [1.4, 1.0], [3.3, 0, -2.4]);
      thing(root, "watermelon", ART.watermelon, [3.3, 0.08, -2.4]);
      hitbox(root, "watermelon", [1.5, 1.0, 1.1], [3.3, 0, -2.4]);
      SPOTS.watermelon = { at: [3.2, 0, -1.05], face: Math.PI };

      // Left wall: an open, stepped cooler (milk, juice, cheese, eggs) and a
      // stepped bakery stand (bread, cookies). No doors, roof or side walls,
      // so everything shows from above and the little ones can pick it easily.
      const fz = -0.85;
      const BIG = 1.5;
      const step = (w: number, h: number, len: number, color: number, x: number, z: number) => box(root, [w, h, len], color, [x, 0, z]);
      box(root, [0.1, 1.5, 2.4], 0x90caf9, [-3.95, 0, fz]); // cold blue back panel
      box(root, [0.12, 0.25, 2.4], 0xe3f2fd, [-3.95, 1.5, fz]);
      step(0.6, 0.95, 2.4, 0x64b5f6, -3.6, fz);
      step(0.5, 0.5, 2.4, 0xbbdefb, -3.05, fz);
      const stock: [string, number, number, number][] = [
        ["milk", -3.6, 0.95, fz - 0.6],
        ["juice", -3.6, 0.95, fz + 0.55],
        ["cheese", -3.05, 0.5, fz - 0.6],
        ["eggs", -3.05, 0.5, fz + 0.6],
      ];
      for (const [id, x, y, z] of stock) {
        const it = thing(root, id, ART[id as "milk"], [x, y, z], Math.PI / 2);
        it.scale.setScalar(BIG);
        // Centre the row of cartons and bottles on its spot.
        it.updateMatrixWorld(true);
        const c = new THREE.Box3().setFromObject(it).getCenter(new THREE.Vector3());
        it.position.z += z - c.z;
        it.position.x += x - c.x;
        hitbox(root, id, [0.6, 0.9, 1.15], [x, y, z]);
        SPOTS[id] = { at: [-2.3, 0, z], face: -Math.PI / 2 };
      }

      const bz = 1.45;
      step(0.6, 0.95, 1.9, DARK_WOOD, -3.6, bz);
      step(0.5, 0.45, 1.9, WOOD, -3.05, bz);
      box(root, [0.1, 1.5, 1.9], 0xffe0b2, [-3.95, 0, bz]);
      const bread = thing(root, "bread", ART.bread, [-3.6, 0.95, bz]);
      bread.scale.set(1.3, 1.3, 0.85);
      const cookies = thing(root, "cookies", ART.cookies, [-3.05, 0.45, bz]);
      cookies.scale.set(1, 1, 0.85);
      hitbox(root, "bread", [0.6, 0.6, 1.9], [-3.6, 0.95, bz]);
      hitbox(root, "cookies", [0.5, 0.6, 1.9], [-3.05, 0.45, bz]);
      SPOTS.bread = { at: [-2.3, 0, bz], face: -Math.PI / 2 };
      SPOTS.cookies = { at: [-2.3, 0, bz], face: -Math.PI / 2 };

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
      // A paper bag at the end of the counter, for the scanned shopping.
      box(counter, [0.3, 0.36, 0.26], 0xd7b48a, [BAG_AT.x, 0.9, BAG_AT.z]);
      box(counter, [0.26, 0.02, 0.22], 0x8d6e63, [BAG_AT.x, 1.26, BAG_AT.z]);
      root.add(tagPart(counter, "checkout"));

      // The child's character and cart.
      avatar = new THREE.Group();
      avatarBody = makeAvatarBody();
      avatarBody.visible = view !== "eyes";
      avatar.add(avatarBody);
      root.add(avatar);
      cart = new THREE.Group();
      ART.shoppingCart(cart);
      cart.scale.setScalar(0.62);
      hands = makeHands();
      cart.add(hands);
      root.add(cart);
      shopRoot = root;
      camReady = false;
      moves = [];
      items.clear();
      inCart.forEach(placeCartItem);
      sync();

      const model = finish(root);
      model.camera = (cam) => {
        if (view === "overview" || !shopRoot) return false;
        const fwd = new THREE.Vector3(Math.sin(facing), 0, Math.cos(facing));
        let fov: number;
        if (view === "follow") {
          fov = 50;
          // Above and in front of the character, always the same angle, looking down past the cashier.
          camLook.copy(pos).add(new THREE.Vector3(0, 0.5, -0.4));
          // Closer on wide, short screens (phone held sideways) so the character stays big.
          const k = cam.aspect > 1.3 ? 0.65 : 1;
          camPos.copy(pos).add(new THREE.Vector3(0, 4.0 * k, 2.9 * k));
        } else {
          fov = 70;
          const dir = new THREE.Vector3(Math.sin(facing + lookYaw), 0, Math.cos(facing + lookYaw));
          camPos.copy(pos).addScaledVector(fwd, -0.45).setY(1.2);
          camLook.copy(camPos).addScaledVector(dir, 1).setY(1.2 - 0.24);
        }
        const wp = shopRoot.localToWorld(camPos.clone());
        const wl = shopRoot.localToWorld(camLook.clone());
        if (!camReady) {
          cam.position.copy(wp);
          camReady = true;
        } else {
          cam.position.lerp(wp, view === "eyes" ? 0.35 : 0.12);
        }
        cam.lookAt(wl);
        if (cam.fov !== fov) {
          cam.fov = fov;
          cam.updateProjectionMatrix();
        }
        return true;
      };
      model.onDrag = (dx) => {
        if (view !== "eyes") return;
        // Swipe to look around; the body turns with the head once it is still.
        if (route) lookYaw = THREE.MathUtils.clamp(lookYaw - dx * 0.008, -1.2, 1.2);
        else facing -= dx * 0.008;
      };
      model.update = (dt) => {
        t += dt;
        for (const mv of moves) {
          if (mv.delay > 0) {
            mv.delay -= dt;
            continue;
          }
          mv.t = Math.min(1, mv.t + dt / mv.dur);
          const k = mv.t * mv.t * (3 - 2 * mv.t);
          mv.obj.position.lerpVectors(mv.from, mv.to, k);
          mv.obj.position.y += Math.sin(Math.PI * mv.t) * mv.hop;
        }
        const finished = moves.filter((mv) => mv.t >= 1);
        moves = moves.filter((mv) => mv.t < 1);
        finished.forEach((mv) => mv.then?.());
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
        if (!moving) lookYaw *= 0.9;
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
      avatarBody.visible = view !== "eyes";
      avatar.add(avatarBody);
      if (cart && hands) {
        cart.remove(hands);
        hands = makeHands();
        cart.add(hands);
      }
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
    unloadToBelt(then) {
      if (onBelt || !shopRoot) return then?.();
      onBelt = true;
      const root = shopRoot;
      root.updateMatrixWorld(true);
      inCart.forEach((id, i) => {
        const obj = items.get(id);
        if (!obj) return;
        root.attach(obj);
        obj.scale.setScalar(BELT_SCALE);
        const last = i === inCart.length - 1;
        moves.push({ obj, from: obj.position.clone(), to: beltSpot(i), hop: 0.6, t: 0, dur: 0.55, delay: i * 0.35, then: last ? then : undefined });
      });
      if (!inCart.length) then?.();
    },
    scan(id) {
      const obj = items.get(id);
      if (!obj || !onBelt || scanned.has(id)) return;
      const atTill = new THREE.Vector3(BELT.x, BELT.y + 0.12, BELT.tillZ);
      moves.push({
        obj, from: obj.position.clone(), to: atTill, hop: 0, t: 0, dur: 0.45, delay: 0,
        then: () => moves.push({ obj, from: atTill.clone(), to: BAG_AT.clone().setY(BAG_AT.y + 0.3), hop: 0.35, t: 0, dur: 0.45, delay: 0.15, then: () => (obj.visible = false) }),
      });
      // The rest of the belt moves up towards the till.
      scanned.add(id);
      inCart
        .filter((other) => !scanned.has(other))
        .forEach((other, i) => {
          const o = items.get(other)!;
          moves.push({ obj: o, from: o.position.clone(), to: beltSpot(i), hop: 0, t: 0, dur: 0.45, delay: 0 });
        });
    },
    isWalking: () => route !== null,
    setView(next) {
      view = next;
      camReady = false;
      lookYaw = 0;
      if (hands) hands.visible = next === "eyes";
      if (avatarBody) avatarBody.visible = next !== "eyes";
    },
  };
}
