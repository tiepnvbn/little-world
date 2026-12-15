import { describe, expect, it } from "vitest";
import { FRIENDS, ITEM_BY_ID, SHELVES, WARDROBE, toggleItem, isWorn, type Outfit } from "./wardrobe";

const item = (id: string) => ITEM_BY_ID.get(id)!;

describe("dress-up wardrobe", () => {
  it("has unique ids, and every item sits on a shelf", () => {
    expect(new Set(WARDROBE.map((i) => i.id)).size).toBe(WARDROBE.length);
    for (const i of WARDROBE) expect(SHELVES.some((s) => s.slots.includes(i.slot))).toBe(true);
  });
  it("starter outfits only use items in their own slot", () => {
    for (const f of FRIENDS) for (const [slot, id] of Object.entries(f.starter)) expect(item(id).slot).toBe(slot);
  });
  it("puts items on and takes them off", () => {
    const base: Outfit = { hair: "short-hair" };
    const capped = toggleItem(base, item("cap"));
    expect(isWorn(capped, item("cap"))).toBe(true);
    expect(toggleItem(capped, item("crown")).hat).toBe("crown");
    expect(toggleItem(capped, item("cap")).hat).toBeUndefined();
  });
  it("a dress replaces top and bottom, and the other way round", () => {
    const o = toggleItem(toggleItem({ hair: "bun" }, item("t-shirt")), item("shorts"));
    const dressed = toggleItem(o, item("dress"));
    expect(dressed).toEqual({ hair: "bun", dress: "dress" });
    expect(toggleItem(dressed, item("skirt"))).toEqual({ hair: "bun", bottom: "skirt" });
  });
  it("hair can be changed but never taken off", () => {
    expect(toggleItem({ hair: "bun" }, item("bun")).hair).toBe("bun");
    expect(toggleItem({ hair: "bun" }, item("ponytail")).hair).toBe("ponytail");
  });
});
