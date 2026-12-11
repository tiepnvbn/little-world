// Writes src/voice/phrases.generated.json from src/voice/phrases.ts (via the voice test).
import { spawnSync } from "node:child_process";

const r = spawnSync("npx", ["vitest", "run", "src/voice"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, UPDATE_VOICE_PHRASES: "1" },
});
process.exit(r.status ?? 1);
