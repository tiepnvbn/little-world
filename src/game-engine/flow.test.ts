import { describe, expect, it } from "vitest";
import { cornerOrder, flowOrder, neighbour, worldOrder } from "./flow";
import { getGame } from "./registry";

const opts = { age: 3 as const, hideOutOfAge: false, unlocked: true };

describe("game flow", () => {
  it("goes through every skill game, one area after another, and wraps around", () => {
    const order = flowOrder(3, false);
    expect([...order].sort()).toEqual([...cornerOrder(3, false)].sort());
    expect(neighbour(order[0], false, 1, opts)?.id).toBe(order[1]);
    expect(neighbour(order[0], false, -1, opts)?.id).toBe(order[order.length - 1]);
  });
  it("offers a game from another area next", () => {
    const order = flowOrder(3, false);
    const area = (id: string) => getGame(id)?.domain;
    expect(area(order[1])).not.toBe(area(order[0]));
  });
  it("skips pack games when the pack is not open", () => {
    const order = flowOrder(3, false);
    const i = order.indexOf("stories");
    const before = order[i - 1];
    expect(neighbour(before, false, 1, { ...opts, unlocked: false })?.id).not.toBe("stories");
  });
  it("goes from learning the words to the find game of the same place", () => {
    const w = worldOrder(true);
    expect(w[0].href).toBe("/games/home-rooms");
    expect(neighbour("home-rooms", false, 1, opts)?.href).toBe("/games/home-rooms?mode=find");
    expect(neighbour("home-rooms", true, 1, opts)?.href).toBe("/games/home-day");
  });
});
