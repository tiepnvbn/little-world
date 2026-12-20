import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { GAMES } from "@/game-engine/registry";
import { ICONS_3D } from "./icons3d";
import { emojiKey } from "./Icon3D";

describe("3D icons", () => {
  const files = new Set(readdirSync(join(process.cwd(), "public/art/icons3d")).map((f) => f.replace(/\.webp$/, "")));
  it("lists exactly the pictures on disk", () => {
    for (const k of ICONS_3D) expect(files.has(k), k).toBe(true);
  });
  it("has a picture for every game icon, so the home screen looks of one piece", () => {
    for (const g of GAMES) expect(ICONS_3D.has(emojiKey(g.icon)), `${g.id} ${g.icon}`).toBe(true);
  });
});
