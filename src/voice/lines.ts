/**
 * A spoken line in both languages, for content that keeps its words next to
 * its data (habits, stories...). `talk(mode).line(l)` picks the language, and
 * every line listed by `EXTRA_LINES` is recorded by the voice scripts.
 */
export interface Line {
  vi: string;
  en: string;
}

export const line = (vi: string, en: string): Line => ({ vi, en });
