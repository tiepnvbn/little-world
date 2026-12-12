/** Language of a single voice line or piece of text. */
export type Lang = "vi" | "en";

/**
 * What the child hears and sees, chosen by a parent:
 * - "vi": everything in Vietnamese (the original app)
 * - "en": everything in English
 * - "bi": Vietnamese instructions, and the word being learned is also said in English
 */
export type LangMode = "vi" | "en" | "bi";

export const LANG_MODES: { id: LangMode; label: string; hint: string }[] = [
  { id: "vi", label: "Tiếng Việt", hint: "Mọi câu nói bằng tiếng Việt" },
  { id: "bi", label: "Song ngữ", hint: "Hướng dẫn tiếng Việt, từ mới đọc thêm bằng tiếng Anh" },
  { id: "en", label: "English", hint: "Mọi câu nói và chữ trên màn hình bằng tiếng Anh" },
];

/** Language of on-screen text for the child. Bilingual mode keeps Vietnamese text. */
export const textLang = (mode: LangMode): Lang => (mode === "en" ? "en" : "vi");
