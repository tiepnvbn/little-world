// Creates activation codes for the "world" pack (for kindergartens, teachers, families in need).
// Prints the plain codes (give them out; they are NOT stored in the repo) and adds their
// SHA-256 hashes to src/services/premium/codes.json.
//
//   node scripts/premium/make-codes.mjs 20 truong-hoa-mai
//
// Codes look like LW-7K3M-Q9XD (no 0/O/1/I/L to avoid mix-ups when typed).
import { createHash, randomInt } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const file = join(dirname(fileURLToPath(import.meta.url)), "../../src/services/premium/codes.json");
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const count = Number(process.argv[2] ?? 10);
const label = process.argv[3] ?? "codes";
if (!Number.isInteger(count) || count < 1 || count > 1000) throw new Error("count must be 1-1000");

const part = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const normalize = (c) => c.toUpperCase().replace(/[^A-Z0-9]/g, "");
const data = JSON.parse(readFileSync(file, "utf8"));
const codes = [];
while (codes.length < count) {
  const code = `LW-${part()}-${part()}`;
  const hash = createHash("sha256").update(normalize(code)).digest("hex");
  if (data.hashes.includes(hash)) continue;
  data.hashes.push(hash);
  codes.push(code);
}
writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
console.log(`# ${label}: ${count} codes (hashes added to codes.json)`);
for (const c of codes) console.log(c);
