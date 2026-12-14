import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { hashCode, normalizeCode, redeemCode, getPremium } from "./premium";
import { isGameFree } from "@/game-engine/world";
import { GAMES } from "@/game-engine/registry";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

describe("world pack", () => {
  it("keeps every skill, creative, home and body game free", () => {
    const paid = GAMES.filter((g) => !isGameFree(g.id)).map((g) => g.id);
    expect(paid.sort()).toEqual(["clinic", "doctor-visit", "kindergarten", "park", "park-day", "school-day", "shopping-trip", "supermarket"]);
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
