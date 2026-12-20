import { ICONS_3D } from "./icons3d";

/** Code points of an emoji without the emoji-style selector: "🐶" → "1f436". */
export const emojiKey = (e: string) =>
  [...e]
    .map((c) => c.codePointAt(0)!)
    .filter((c) => c !== 0xfe0f)
    .map((c) => c.toString(16))
    .join("-");

/**
 * A game or place icon in the 3D style when the picture exists, else the
 * emoji itself. Sized by the font size around it (1em), like the emoji was.
 */
export function Icon3D({ e, className = "" }: { e: string; className?: string }) {
  const key = emojiKey(e);
  if (!ICONS_3D.has(key)) return <span className={className}>{e}</span>;
  return (
    // Plain <img>: tiny static files, cached by the service worker.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/art/icons3d/${key}.webp`} alt="" width={144} height={144} loading="lazy" decoding="async" draggable={false} className={`inline-block h-[1.15em] w-[1.15em] align-middle select-none ${className}`} />
  );
}
