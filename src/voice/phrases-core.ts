/** Canonical form used for lookup, so stray spaces never cause a miss. */
export function normalizePhrase(text: string): string {
  return text.normalize("NFC").replace(/\s+/g, " ").trim();
}

/** Stable short file id for a phrase (FNV-1a, 32-bit, hex). */
export function clipId(text: string): string {
  const s = normalizePhrase(text);
  let h = 0x811c9dc5;
  const bytes = new TextEncoder().encode(s);
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
