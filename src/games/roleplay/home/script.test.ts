import { describe, expect, it } from "vitest";
import { ROOMS } from "@/games/vocab/words";
import { ROOM_BUILDERS } from "@/games/vocab/home/rooms";
import { DAY, dayFor, dayStars } from "./script";

describe("a day at home", () => {
  it("asks only for things that are in the room", () => {
    for (const step of DAY) {
      const room = ROOMS.find((r) => r.id === step.room);
      expect(room, step.id).toBeDefined();
      expect(ROOM_BUILDERS[step.room], step.id).toBeDefined();
      expect(room!.words.some((w) => w.id === step.word), step.id).toBe(true);
    }
  });

  it("starts with waking up and ends in bed at every age", () => {
    for (const age of [2, 3, 4, 5] as const) {
      const day = dayFor(age);
      expect(day[0].id).toBe("hug");
      expect(day[day.length - 1].id).toBe("sleep");
    }
    expect(dayFor(2).length).toBeLessThan(dayFor(4).length);
  });

  it("always gives at least one star", () => {
    expect(dayStars(0)).toBe(3);
    expect(dayStars(100)).toBe(1);
  });
});
