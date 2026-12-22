import { ICONS_3D } from "./icons3d";

/** Code points of an emoji without the emoji-style selector: "🐶" → "1f436". */
export const emojiKey = (e: string) =>
  [...e]
    .map((c) => c.codePointAt(0)!)
    .filter((c) => c !== 0xfe0f)
    .map((c) => c.toString(16))
    .join("-");

/** One emoji, joined ones ("👨‍🌾") included. */
const EMOJI = /\p{Extended_Pictographic}\ufe0f?(?:\u200d\p{Extended_Pictographic}\ufe0f?)*/gu;

/** The pictures for a string of emoji ("🦷✨" has two), or null when any part has none. */
export function pictureKeys(e: string): string[] | null {
  const one = emojiKey(e);
  if (ICONS_3D.has(one)) return [one];
  if (e.replace(EMOJI, "").trim()) return null;
  const keys = (e.match(EMOJI) ?? []).map(emojiKey);
  return keys.length && keys.every((k) => ICONS_3D.has(k)) ? keys : null;
}

/**
 * Our own drawing of an emoji (flat cartoon, public/art/icons) when there is one,
 * else the emoji itself. A pair of emoji becomes two
 * pictures. Sized by the font size around it (1em), like the emoji was.
 */
export function Icon3D({ e, className = "" }: { e: string; className?: string }) {
  const keys = pictureKeys(e);
  if (!keys) return <span className={className}>{e}</span>;
  const picture = (key: string, i = 0, more = "") => (
    // Plain <img>: tiny static files, cached by the service worker.
    // eslint-disable-next-line @next/next/no-img-element
    <img key={i} src={`/art/icons/${key}.svg`} alt="" width={128} height={128} loading="lazy" decoding="async" draggable={false} className={`inline-block h-[1.15em] w-[1.15em] align-middle select-none ${more}`} />
  );
  if (keys.length === 1) return picture(keys[0], 0, className);
  return <span className={`whitespace-nowrap ${className}`}>{keys.map((k, i) => picture(k, i))}</span>;
}

/** The same picture inside an SVG, centred on (x, y) and `size` units tall, like a centred emoji <text>. */
export function SvgIcon3D({ e, x, y, size, className }: { e: string; x: number; y: number; size: number; className?: string }) {
  const key = emojiKey(e);
  if (!ICONS_3D.has(key))
    return (
      <text x={x} y={y} fontSize={size} textAnchor="middle" dominantBaseline="central" className={className}>
        {e}
      </text>
    );
  const s = size * 1.15;
  return <image href={`/art/icons/${key}.svg`} x={x - s / 2} y={y - s / 2} width={s} height={s} className={className} />;
}
