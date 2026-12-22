import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { GAMES } from "@/game-engine/registry";
import { ICONS_3D } from "./icons3d";
import { emojiKey, pictureKeys } from "./Icon3D";

describe("icon pictures", () => {
  const files = new Set(readdirSync(join(process.cwd(), "public/art/icons")).map((f) => f.replace(/\.svg$/, "")));
  it("lists exactly the pictures on disk", () => {
    expect([...ICONS_3D].sort()).toEqual([...files].sort());
  });
  it("has a picture for every game icon, so the home screen looks of one piece", () => {
    for (const g of GAMES) expect(ICONS_3D.has(emojiKey(g.icon)), `${g.id} ${g.icon}`).toBe(true);
  });
  it("splits a pair of emoji into its pictures, and leaves other text alone", () => {
    expect(pictureKeys("🦷✨")).toEqual(["1f9b7", "2728"]);
    expect(pictureKeys("👨‍🌾")).toEqual(["1f468-200d-1f33e"]);
    expect(pictureKeys("👨‍🌾☀️")).toEqual(["1f468-200d-1f33e", "2600"]);
    expect(pictureKeys("3")).toBeNull();
    expect(pictureKeys("2 🍎")).toBeNull();
    expect(pictureKeys("🇬🇧")).toBeNull();
  });
});
