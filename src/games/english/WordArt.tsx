import type { Word } from "./vocab";

/** Picture for a word: an emoji, a colour swatch or a big digit. Sized by the parent's font size. */
export function WordArt({ word, size }: { word: Word; size: number }) {
  if (word.hex) {
    return (
      <span
        aria-hidden
        className="block rounded-full border-4 border-slate-200 shadow-inner"
        style={{ width: size * 0.62, height: size * 0.62, background: word.hex }}
      />
    );
  }
  if (word.digit) {
    return (
      <span aria-hidden className="leading-none font-extrabold text-slate-700" style={{ fontSize: size * 0.55 }}>
        {word.digit}
      </span>
    );
  }
  return (
    <span aria-hidden className="leading-none" style={{ fontSize: size * 0.55 }}>
      {word.emoji}
    </span>
  );
}
