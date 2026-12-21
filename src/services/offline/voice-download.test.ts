import { afterEach, describe, expect, it, vi } from "vitest";
import { clipsMB, onMobileData } from "./voice-download";

describe("voice download on mobile data", () => {
  afterEach(() => vi.unstubAllGlobals());
  const withConnection = (c: object | undefined) => vi.stubGlobal("navigator", { connection: c });

  it("holds back on mobile data or when the phone saves data", () => {
    withConnection({ type: "cellular" });
    expect(onMobileData()).toBe(true);
    withConnection({ type: "wifi", saveData: true });
    expect(onMobileData()).toBe(true);
  });

  it("goes ahead on Wi-Fi, and where the browser does not tell (iPhones)", () => {
    withConnection({ type: "wifi" });
    expect(onMobileData()).toBe(false);
    withConnection(undefined);
    expect(onMobileData()).toBe(false);
  });

  it("gives parents a rough size", () => {
    expect(clipsMB(2756)).toBeGreaterThan(30);
    expect(clipsMB(2756)).toBeLessThan(50);
    expect(clipsMB(1)).toBe(1);
  });
});
