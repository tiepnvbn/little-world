import { describe, expect, it } from "vitest";
import { writeKey } from "@/services/storage/local-store";
import { addChild, allChildren, getSettings, removeChild, switchChild, updateSettings } from "./settings";

describe("settings", () => {
  it("drops the old play-on switch: every family starts with it off", () => {
    writeKey("settings", { child: { id: "local-child", nickname: "Bin", avatar: "bear", age: 3, birth: null }, autoStart: true });
    const s = getSettings();
    expect(s.autoPlay).toBe(false);
    expect("autoStart" in s).toBe(false);
  });

  it("keeps brothers and sisters, each with their own age, and switches between them", () => {
    writeKey("settings", { child: { id: "local-child", nickname: "Bin", avatar: "bear", age: 5, birth: null } });
    const id = addChild({ nickname: "Na", avatar: "bunny", age: 2, birth: null });
    expect(allChildren().map((c) => c.nickname)).toEqual(["Bin", "Na"]);
    switchChild(id);
    expect(getSettings().child).toMatchObject({ id, nickname: "Na", age: 2 });
    expect(getSettings().others.map((c) => c.nickname)).toEqual(["Bin"]);
    updateSettings({ child: { age: 3 } });
    switchChild("local-child");
    expect(getSettings().child.nickname).toBe("Bin");
    expect(getSettings().others[0]).toMatchObject({ nickname: "Na", age: 3 });
    removeChild(id);
    expect(getSettings().others).toEqual([]);
  });
});
