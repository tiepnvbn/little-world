import { describe, expect, it } from "vitest";
import { timeStretch } from "./timeStretch";

const SR = 24000;
const tone = (freq: number, secs: number) =>
  Float32Array.from({ length: SR * secs }, (_, i) => Math.sin((2 * Math.PI * freq * i) / SR));

/** Dominant frequency from zero crossings. */
function freqOf(x: Float32Array) {
  let crossings = 0;
  for (let i = 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) crossings++;
  return (crossings * SR) / x.length;
}

describe("timeStretch", () => {
  it("leaves normal speed untouched", () => {
    const x = tone(220, 1);
    expect(timeStretch(x, 1, SR)).toBe(x);
  });

  it.each([0.75, 0.85])("makes speech longer at %f without changing pitch", (rate) => {
    const x = tone(220, 1);
    const y = timeStretch(x, rate, SR);
    expect(y.length / x.length).toBeCloseTo(1 / rate, 1);
    expect(freqOf(y.subarray(SR * 0.1, y.length - SR * 0.1))).toBeCloseTo(220, -1);
    // No clicks or blow-ups from the overlap-add.
    expect(Math.max(...y.map(Math.abs))).toBeLessThan(1.1);
  });
});
