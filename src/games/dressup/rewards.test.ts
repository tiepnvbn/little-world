import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { dueRewards, REWARDS, withDue, canWear, HABIT_DAYS_FOR_CAPE } from "./rewards";
import { FRIENDS, ITEM_BY_ID } from "./wardrobe";
import { buildItem } from "./dollModel";
import { getGame } from "@/game-engine/registry";
import { buildKidFigure, freeSpot } from "./kidFigure";
import { emptyProgress } from "@/game-engine/progress";

const played = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { ...emptyProgress(), completions: 1 }]));

describe("wardrobe rewards", () => {
  it("every reward is a real wardrobe item with a 3D shape, given by a real game", () => {
    for (const r of REWARDS) {
      const item = ITEM_BY_ID.get(r.item);
      expect(item, r.item).toBeDefined();
      expect(buildItem(item!, FRIENDS[0]).children.length, r.item).toBeGreaterThan(0);
      if (r.game) expect(getGame(r.game), r.game).toBeDefined();
      expect(r.game || r.habitDays).toBeTruthy();
    }
    expect(new Set(REWARDS.map((r) => r.item)).size).toBe(REWARDS.length);
  });

  it("finishing a place once gives its item", () => {
    expect(dueRewards({}, { done: {} })).toEqual([]);
    expect(dueRewards(played("park-day", "counting"), { done: {} })).toEqual(["helmet"]);
    expect(dueRewards({ "park-day": { ...emptyProgress(), plays: 3 } }, { done: {} })).toEqual([]);
  });

  it("habit days done for real give the cape", () => {
    const days = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`2026-12-0${i + 1}`, ["teeth"]]));
    expect(dueRewards({}, { done: days(HABIT_DAYS_FOR_CAPE - 1) })).toEqual([]);
    expect(dueRewards({}, { done: days(HABIT_DAYS_FOR_CAPE) })).toEqual(["cape"]);
  });

  it("earned items stay, and only new ones are reported", () => {
    const first = withDue({ items: [], fresh: [] }, ["helmet"]);
    expect(first.added).toEqual(["helmet"]);
    expect(first.next).toEqual({ items: ["helmet"], fresh: ["helmet"] });
    const again = withDue(first.next, ["helmet"]);
    expect(again.added).toEqual([]);
    expect(again.next).toBe(first.next);
    // The play that gave it may be forgotten later; the item stays.
    expect(withDue(first.next, []).next.items).toEqual(["helmet"]);
  });

  it("only reward items can be locked", () => {
    const none = { items: [], fresh: [] };
    expect(canWear(none, "cap")).toBe(true);
    expect(canWear(none, "helmet")).toBe(false);
    expect(canWear({ items: ["helmet"], fresh: [] }, "helmet")).toBe(true);
  });
});

describe("the child's figure in other scenes", () => {
  it("stands with its feet on the floor", () => {
    const g = buildKidFigure({ friend: FRIENDS[4], outfit: FRIENDS[4].starter }, 0.3);
    g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g);
    expect(Math.abs(b.min.y)).toBeLessThan(0.08);
    expect(b.max.y).toBeGreaterThan(1);
    expect(b.max.y).toBeLessThan(1.6);
    // Not something to tap in the scene.
    let tagged = 0;
    g.traverse((o) => void (o.userData.part && tagged++));
    expect(tagged).toBe(0);
  });

  it("finds a spot clear of the furniture", () => {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.BoxGeometry(6, 0.15, 5));
    root.add(floor);
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1));
    sofa.position.set(1.3, 0.5, 1.3);
    root.add(sofa);
    const p = freeSpot(root, 0.4);
    const hit = Math.abs(p.x - 1.3) < 1 + 0.4 && Math.abs(p.z - 1.3) < 0.5 + 0.4;
    expect(hit).toBe(false);
    expect(Math.abs(p.x)).toBeLessThanOrEqual(2.41);
  });
});
