import { describe, expect, it } from "vitest";
import { ROOM_BUILDERS } from "@/games/vocab/home/rooms";
import { SCHOOL_BUILDERS } from "@/games/vocab/school/school";
import { PARK_BUILDERS } from "@/games/vocab/park/park";
import { DOCTOR_BUILDERS } from "@/games/vocab/doctor/doctor";
import { dayStars, stepsFor } from "./script";
import { DAY_SCRIPTS } from "./scripts";
import { HOME_DAY } from "../home/script";
import { SCHOOL_DAY } from "../school/script";
import { PARK_DAY } from "../park/script";
import { DOCTOR_DAY } from "../doctor/script";

const BUILDERS = { home: ROOM_BUILDERS, school: SCHOOL_BUILDERS, park: PARK_BUILDERS, doctor: DOCTOR_BUILDERS } as Record<string, Record<string, unknown>>;

describe("role-play days", () => {
  it("asks only for things that are in the place", () => {
    for (const script of DAY_SCRIPTS)
      for (const step of script.steps) {
        const place = script.places.find((r) => r.id === step.room);
        expect(place, `${script.id}/${step.id}`).toBeDefined();
        expect(BUILDERS[script.id][step.room], `${script.id}/${step.id}`).toBeDefined();
        expect(place!.words.some((w) => w.id === step.word), `${script.id}/${step.id}`).toBe(true);
      }
  });

  it("keeps the same start and end at every age, shorter for little ones", () => {
    for (const [script, first, last] of [[HOME_DAY, "hug", "sleep"], [SCHOOL_DAY, "bag", "home"], [PARK_DAY, "duck", "bike"], [DOCTOR_DAY, "mask", "medicine"]] as const) {
      for (const age of [2, 3, 4, 5] as const) {
        const day = stepsFor(script, age);
        expect(day[0].id).toBe(first);
        expect(day[day.length - 1].id).toBe(last);
      }
      expect(stepsFor(script, 2).length).toBeLessThan(stepsFor(script, 4).length);
    }
  });

  it("gives every reply a unique id", () => {
    for (const s of DAY_SCRIPTS) {
      const ids = [...s.replies.hello, ...s.replies.bye].map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("always gives at least one star", () => {
    expect(dayStars(0)).toBe(3);
    expect(dayStars(100)).toBe(1);
  });
});
