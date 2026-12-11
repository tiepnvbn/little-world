import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allPhrases, clipId, P } from "./phrases";
import { PHRASES, VOICES, type VoiceGender } from "./catalog";

const root = join(__dirname, "..", "..");
const generated = join(__dirname, "phrases.generated.json");

describe("voice phrases", () => {
  const phrases = allPhrases();

  it("phrase list is up to date (run `npm run voice:phrases` after changing phrases)", () => {
    if (process.env.UPDATE_VOICE_PHRASES === "1") {
      writeFileSync(generated, JSON.stringify(phrases, null, 2) + "\n");
    }
    const onDisk = JSON.parse(readFileSync(generated, "utf8"));
    expect(onDisk).toEqual(phrases);
    if (process.env.UPDATE_VOICE_PHRASES !== "1") expect(PHRASES).toEqual(phrases);
  });

  it("clip ids never collide", () => {
    const ids = phrases.map(clipId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers dynamic lines", () => {
    expect(phrases).toContain(P.addPrompt("quả táo", 5, 5));
    expect(phrases).toContain(P.colorPrompt("đỏ", "quả táo"));
    expect(phrases).toContain(P.number(10));
  });

  it.each(Object.keys(VOICES) as VoiceGender[])("every phrase is recorded in the %s voice", (g) => {
    if (process.env.UPDATE_VOICE_PHRASES === "1") return;
    const dir = join(root, "public", "voice", VOICES[g].dir);
    const missing = phrases.filter((p) => {
      const f = join(dir, `${clipId(p)}.mp3`);
      return !existsSync(f) || statSync(f).size < 500;
    });
    expect(missing, "run `npm run voice:generate` (see scripts/voice/README.md)").toEqual([]);
  });
});
