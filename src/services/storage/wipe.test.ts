import { describe, expect, it } from "vitest";
import { appKeys } from "./wipe";

describe("appKeys", () => {
  it("picks only the app's own keys", () => {
    const keys = ["lw:v1:settings", "lw:v1:activity:local-child", "lw-avatar", "lw-shop-view", "lw-dress-up", "other-site", "lw:v2:x"];
    const storage = { length: keys.length, key: (i: number) => keys[i] ?? null };
    expect(appKeys(storage)).toEqual(["lw:v1:settings", "lw:v1:activity:local-child", "lw-avatar", "lw-shop-view", "lw-dress-up"]);
  });
});
