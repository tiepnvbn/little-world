import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { hashCode, normalizeCode, redeemCode, getPremium, trialDaysLeft } from "./premium";
import { isGameFree } from "@/game-engine/world";
import { GAMES } from "@/game-engine/registry";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

describe("world pack", () => {
  it("keeps skills free, except the pack games and the paid places", () => {
    const paid = GAMES.filter((g) => !isGameFree(g.id)).map((g) => g.id);
    expect(paid.sort()).toEqual([
      "add-take", "clinic", "count-20", "doctor-visit", "kindergarten", "kitchen", "park", "park-day", "read-words", "school-day", "shopping-trip", "stories", "supermarket", "tone-marks", "vn-letters",
    ]);
  });

  it("counts the free week in whole days", () => {
    const start = { start: new Date(2026, 11, 10, 22).toISOString() };
    expect(trialDaysLeft(null, new Date(2026, 11, 10))).toBe(0);
    expect(trialDaysLeft(start, new Date(2026, 11, 10, 23))).toBe(7);
    expect(trialDaysLeft(start, new Date(2026, 11, 16, 8))).toBe(1);
    expect(trialDaysLeft(start, new Date(2026, 11, 17, 8))).toBe(0);
  });

  it("normalizes and hashes codes like the code script", async () => {
    expect(normalizeCode(" lw-7k3m q9xd ")).toBe("LW7K3MQ9XD");
    expect(await hashCode("lw-7k3m-q9xd")).toBe(sha("LW7K3MQ9XD"));
  });

  it("unlocks only with a listed code", async () => {
    const hashes = [sha("LW7K3MQ9XD")];
    expect(await redeemCode("LW-AAAA-BBBB", hashes)).toBe(false);
    expect(getPremium().unlocked).toBe(false);
    expect(await redeemCode("lw 7k3m q9xd", hashes)).toBe(true);
    expect(getPremium().unlocked).toBe(true);
  });
});
