"use client";

import { useSyncExternalStore } from "react";
import { Mascot } from "./Mascot";
import { ThemeHat } from "./ThemeHat";
import { useAppTheme } from "./Seasonal";
import { closetKey, friendById, ITEM_BY_ID, itemColor, loadCloset, outfitOf, FRIENDS, type Closet, type Friend, type Outfit } from "@/games/dressup/wardrobe";

/**
 * The face on the home screen. "bear" is Gấu Nhỏ; the child can pick a bunny,
 * a kitten, or one of the dress-up friends, who then shows the hairstyle,
 * hat and glasses the child last put on them. All drawn inline, no assets.
 */

export type AvatarId = "bear" | "bunny" | "kitty" | `friend:${string}`;

export const AVATARS: { id: AvatarId; vi: string; en: string }[] = [
  { id: "bear", vi: "Gấu Nhỏ", en: "Little Bear" },
  { id: "bunny", vi: "Thỏ Bông", en: "Bunny" },
  { id: "kitty", vi: "Mèo Mướp", en: "Kitty" },
  ...FRIENDS.map((f) => ({ id: `friend:${f.id}` as AvatarId, vi: f.vi.charAt(0).toUpperCase() + f.vi.slice(1), en: f.en.charAt(0).toUpperCase() + f.en.slice(1) })),
];

/** Older saves kept an emoji here. */
export function normalizeAvatar(raw: string | undefined): AvatarId {
  return AVATARS.some((a) => a.id === raw) ? (raw as AvatarId) : "bear";
}

// The closet lives in localStorage; re-read it when the dress-up game saves.
let closetMemo: { raw: string | null; value: Closet } | null = null;
function getCloset(): Closet {
  const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(closetKey());
  if (!closetMemo || closetMemo.raw !== raw) closetMemo = { raw, value: loadCloset() };
  return closetMemo.value;
}
const SERVER_CLOSET: Closet = { friend: FRIENDS[0].id, outfits: {} };
function subscribeCloset(cb: () => void) {
  window.addEventListener("lw-dress-up", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("lw-dress-up", cb);
    window.removeEventListener("storage", cb);
  };
}
export function useCloset(): Closet {
  return useSyncExternalStore(subscribeCloset, getCloset, () => SERVER_CLOSET);
}

/** Whether the child has picked or dressed a friend yet (in Tủ đồ, the shop or the home face). */
const hasCloset = () => typeof localStorage !== "undefined" && localStorage.getItem(closetKey()) != null;

/**
 * The child's own character: the friend last dressed in Tủ đồ, in the outfit
 * the child gave them. Null until the child has chosen one.
 */
export function useMyFriend(): { friend: Friend; outfit: Outfit } | null {
  const closet = useCloset();
  const chosen = useSyncExternalStore(subscribeCloset, hasCloset, () => false);
  if (!chosen) return null;
  return { friend: friendById(closet.friend), outfit: outfitOf(closet, closet.friend) };
}

/** The child's character as a face, or nothing before one is chosen. */
export function MyFriendFace({ size = 96, className = "" }: { size?: number; className?: string }) {
  const me = useMyFriend();
  return me ? <FriendFace friend={me.friend} outfit={me.outfit} size={size} className={className} /> : null;
}

const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
const shade = (n: number, k: number) => {
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => Math.round(Math.min(255, Math.max(0, x * k))));
  return `rgb(${c.join(",")})`;
};

const SIDE_LOCKS = "Q17 25 60 25 Q103 25 104 66 Q103 76 98 80";
/** The front edge of each hairstyle, the same shapes as in dressup/hair.ts. */
const BANGS = `M22 80 Q17 76 16 66 ${SIDE_LOCKS} Q95 66 91 54 Q82 50 75 55 Q60 48 45 55 Q38 50 29 54 Q25 66 22 80 Z`;
const PARTED = `M22 80 Q17 76 16 66 ${SIDE_LOCKS} Q95 60 60 42 Q25 60 22 80 Z`;
const FRINGE: Record<string, string> = {
  "short-hair": "M16 68 Q15 25 60 25 Q105 25 104 68 Q99 58 93 50 Q78 54 66 53 Q56 52 51 44 Q44 54 34 57 Q22 61 16 68 Z",
  "long-hair": PARTED,
  bun: PARTED,
  pigtails: BANGS,
  "curly-hair": BANGS,
  ponytail: `M22 80 Q17 76 16 66 ${SIDE_LOCKS} Q97 62 88 55 Q66 52 46 44 Q28 52 22 80 Z`,
};

/** The friend's face as a small flat picture, matching the 3D figure. */
export function FriendFace({ friend, outfit, size = 120, className = "" }: { friend: Friend; outfit: Outfit; size?: number; className?: string }) {
  const H = hex(friend.hairColor);
  const skin = hex(friend.skin);
  const color = (id: string | undefined) => {
    const item = id ? ITEM_BY_ID.get(id) : undefined;
    return item ? hex(itemColor(friend, item)) : "#000";
  };
  const hair = outfit.hair;
  const hat = outfit.hat;
  const glasses = outfit.glasses;
  const covered = hat !== undefined && hat !== "crown" && hat !== "bow";
  const curls = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * (0.92 + (i / 12) * 1.16);
    return [60 + Math.cos(a) * 42, 64 + Math.sin(a) * 38] as const;
  });
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-label={friend.vi}>
      {/* hair behind the head */}
      {hair === "long-hair" && <path d="M15 62 Q15 24 60 24 Q105 24 105 62 Q109 84 104 100 Q102 112 96 116 L24 116 Q18 112 16 100 Q11 84 15 62 Z" fill={H} />}
      {hair === "pigtails" && (
        <>
          <path d="M17 60 Q3 62 4 78 Q5 92 13 98 Q20 88 21 74 Z" fill={H} />
          <path d="M103 60 Q117 62 116 78 Q115 92 107 98 Q100 88 99 74 Z" fill={H} />
          <circle cx="17" cy="61" r="4.5" fill="#FF6FA8" />
          <circle cx="103" cy="61" r="4.5" fill="#FF6FA8" />
        </>
      )}
      {hair === "ponytail" && !covered && (
        <>
          <path d="M74 28 Q88 10 104 20 Q118 32 110 56 Q104 48 98 42 Q88 34 78 34 Z" fill={H} />
          <circle cx="79" cy="28" r="5" fill="#FF6FA8" />
        </>
      )}
      {hair === "bun" && !covered && (
        <>
          <circle cx="60" cy="17" r="14" fill={H} />
          <path d="M49 25.5 q11 5 22 0" stroke="#FF6FA8" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      )}
      {hair === "short-hair" && !covered && <path d="M59 26 Q57 16 48 18 M61 26 Q64 13 75 15" stroke={H} strokeWidth="5" fill="none" strokeLinecap="round" />}
      {hair === "curly-hair" && curls.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill={H} />)}
      {/* ears + head */}
      <circle cx="18.5" cy="73" r="7.5" fill={skin} />
      <circle cx="101.5" cy="73" r="7.5" fill={skin} />
      <circle cx="18.5" cy="73" r="4" fill="#E8754F" opacity="0.22" />
      <circle cx="101.5" cy="73" r="4" fill="#E8754F" opacity="0.22" />
      <ellipse cx="60" cy="67" rx="42" ry="39" fill={skin} />
      {/* fringe */}
      <path d={FRINGE[hair] ?? FRINGE["short-hair"]} fill={H} />
      {hair === "curly-hair" && [32, 46, 60, 74, 88].map((x) => <circle key={x} cx={x} cy={40 + Math.abs(x - 60) * 0.14} r="10" fill={H} />)}
      {/* face, as on the 3D friend (vocab/body/kidFace.ts) */}
      <path d="M39.5 59 q5 -3.5 10 -1.2 M80.5 59 q-5 -3.5 -10 -1.2" stroke={shade(friend.hairColor, 0.85)} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <ellipse cx="45" cy="71.5" rx="5.6" ry="7.2" fill="#3F2A22" />
      <ellipse cx="75" cy="71.5" rx="5.6" ry="7.2" fill="#3F2A22" />
      <circle cx="46.8" cy="68.7" r="2.2" fill="#fff" />
      <circle cx="76.8" cy="68.7" r="2.2" fill="#fff" />
      <circle cx="43.2" cy="74.3" r="1" fill="#fff" />
      <circle cx="73.2" cy="74.3" r="1" fill="#fff" />
      {friend.lashes && (
        <>
          <path d="M40.2 68.5 l-4.2 -1.6 M41.2 66 l-3.4 -3.2" stroke="#3F2A22" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M79.8 68.5 l4.2 -1.6 M78.8 66 l3.4 -3.2" stroke="#3F2A22" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="33.5" cy="82" rx="6.5" ry="4.6" fill="#FF7F86" opacity="0.5" />
      <ellipse cx="86.5" cy="82" rx="6.5" ry="4.6" fill="#FF7F86" opacity="0.5" />
      <ellipse cx="60" cy="78" rx="3" ry="2.3" fill="#E8754F" opacity="0.35" />
      <path d="M51 84 q9 1.6 18 0 q-0.5 10.5 -9 10.5 q-8.5 0 -9 -10.5 Z" fill="#A8323E" />
      <path d="M54.8 91.8 q5.2 -3.4 10.4 0 q-2 2.7 -5.2 2.7 q-3.2 0 -5.2 -2.7 Z" fill="#FF8F8F" />
      {glasses && (
        <g>
          <circle cx="45" cy="71.5" r="10.5" fill={glasses === "sunglasses" ? "#263238" : "none"} stroke={color(glasses)} strokeWidth="3" />
          <circle cx="75" cy="71.5" r="10.5" fill={glasses === "sunglasses" ? "#263238" : "none"} stroke={color(glasses)} strokeWidth="3" />
          <path d="M55.5 70 q4.5 -2.5 9 0" stroke={color(glasses)} strokeWidth="3" />
        </g>
      )}
      {/* on the head */}
      {hat === "crown" && (
        <g>
          <path d="M36 34 L36 14 L46 24 L53 8 L60 22 L67 8 L74 24 L84 14 L84 34 Z" fill={color(hat)} stroke={shade(itemColorNum(friend, hat), 0.8)} strokeWidth="1.5" />
          <circle cx="60" cy="27" r="3.8" fill="#F0476A" />
          <circle cx="44" cy="28" r="2.2" fill="#4FC3F7" />
          <circle cx="76" cy="28" r="2.2" fill="#FF8FC0" />
        </g>
      )}
      {hat === "cap" && (
        <g>
          <path d="M18 52 Q18 14 60 14 Q102 14 102 52 Z" fill={color(hat)} />
          <path d="M28 52 Q60 40 100 52 Q104 58 96 58 Q60 50 24 58 Q18 56 28 52 Z" fill={shade(itemColorNum(friend, hat), 0.8)} />
          <path d="M60 22 l2.7 5.5 6 0.9 -4.3 4.2 1 6 -5.4 -2.8 -5.4 2.8 1 -6 -4.3 -4.2 6 -0.9 Z" fill="#fff" />
        </g>
      )}
      {hat === "woolly-hat" && (
        <g>
          <path d="M18 50 Q18 8 60 8 Q102 8 102 50 Z" fill={color(hat)} />
          <rect x="16" y="44" width="88" height="12" rx="6" fill="#F8BBD0" />
          <circle cx="60" cy="8" r="9" fill="#fff" />
        </g>
      )}
      {hat === "sun-hat" && (
        <g>
          <ellipse cx="60" cy="40" rx="58" ry="11" fill={color(hat)} />
          <path d="M28 40 Q28 8 60 8 Q92 8 92 40 Z" fill={color(hat)} />
          <rect x="28" y="30" width="64" height="8" fill="#FF7EB3" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={80 + 5 * Math.cos((a * Math.PI) / 180)} cy={32 + 5 * Math.sin((a * Math.PI) / 180)} r="4" fill="#fff" />
          ))}
          <circle cx="80" cy="32" r="3.2" fill="#FFD23F" />
        </g>
      )}
      {hat === "helmet" && (
        <g>
          <path d="M14 56 Q14 6 60 6 Q106 6 106 56 Z" fill={color(hat)} />
          <rect x="12" y="50" width="96" height="8" rx="4" fill={shade(itemColorNum(friend, hat), 0.75)} />
          <path d="M40 14 v26 M60 10 v30 M80 14 v26" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {hat === "chef-hat" && (
        <g>
          <rect x="26" y="26" width="68" height="20" rx="4" fill={color(hat)} stroke="#E0E0E0" strokeWidth="1.5" />
          <circle cx="36" cy="20" r="14" fill={color(hat)} stroke="#E0E0E0" strokeWidth="1.5" />
          <circle cx="84" cy="20" r="14" fill={color(hat)} stroke="#E0E0E0" strokeWidth="1.5" />
          <circle cx="60" cy="12" r="18" fill={color(hat)} stroke="#E0E0E0" strokeWidth="1.5" />
          <rect x="27" y="22" width="66" height="22" fill={color(hat)} />
        </g>
      )}
      {hat === "bow" && (
        <g transform="translate(88 30) rotate(20)">
          <path d="M0 0 Q-8 -12 -16 -8 Q-21 0 -16 8 Q-8 12 0 0 Z M0 0 Q8 -12 16 -8 Q21 0 16 8 Q8 12 0 0 Z" fill={color(hat)} />
          <circle r="5" fill={shade(itemColorNum(friend, hat), 0.85)} />
        </g>
      )}
    </svg>
  );
}

function itemColorNum(friend: Friend, id: string): number {
  const item = ITEM_BY_ID.get(id);
  return item ? itemColor(friend, item) : 0;
}

function Bunny({ size, className }: { size: number; className: string }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-label="Thỏ Bông">
      <ellipse cx="40" cy="28" rx="11" ry="26" fill="#F3F0F7" />
      <ellipse cx="80" cy="28" rx="11" ry="26" fill="#F3F0F7" />
      <ellipse cx="40" cy="30" rx="5" ry="18" fill="#FFC1D6" />
      <ellipse cx="80" cy="30" rx="5" ry="18" fill="#FFC1D6" />
      <circle cx="60" cy="70" r="40" fill="#F3F0F7" />
      <circle cx="45" cy="66" r="5.5" fill="#3A2A22" />
      <circle cx="75" cy="66" r="5.5" fill="#3A2A22" />
      <circle cx="47" cy="64" r="1.8" fill="#fff" />
      <circle cx="77" cy="64" r="1.8" fill="#fff" />
      <ellipse cx="60" cy="78" rx="5" ry="3.5" fill="#FF8FB1" />
      <path d="M52 86 q4 5 8 0 q4 5 8 0" stroke="#8A5A6A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="33" cy="82" r="6" fill="#FFB3C7" opacity="0.7" />
      <circle cx="87" cy="82" r="6" fill="#FFB3C7" opacity="0.7" />
    </svg>
  );
}

function Kitty({ size, className }: { size: number; className: string }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-label="Mèo Mướp">
      <path d="M22 50 L26 12 L52 34 Z" fill="#F4A259" />
      <path d="M98 50 L94 12 L68 34 Z" fill="#F4A259" />
      <path d="M28 40 L30 22 L44 34 Z" fill="#FFD6E0" />
      <path d="M92 40 L90 22 L76 34 Z" fill="#FFD6E0" />
      <circle cx="60" cy="66" r="42" fill="#F4A259" />
      <path d="M52 26 q8 10 16 0" stroke="#D9822B" strokeWidth="5" fill="none" />
      <ellipse cx="60" cy="82" rx="20" ry="14" fill="#FFF3E0" />
      <ellipse cx="45" cy="62" rx="5.5" ry="7" fill="#3A2A22" />
      <ellipse cx="75" cy="62" rx="5.5" ry="7" fill="#3A2A22" />
      <circle cx="47" cy="59" r="1.8" fill="#fff" />
      <circle cx="77" cy="59" r="1.8" fill="#fff" />
      <path d="M56 76 L64 76 L60 81 Z" fill="#FF8FB1" />
      <path d="M60 81 q-4 6 -9 3 M60 81 q4 6 9 3" stroke="#5B3A29" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M30 78 h-16 M30 84 l-14 4 M90 78 h16 M90 84 l14 4" stroke="#5B3A29" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function AvatarFace({ avatar, size = 96, className = "" }: { avatar: string | undefined; size?: number; className?: string }) {
  const id = normalizeAvatar(avatar);
  const closet = useCloset();
  const { theme } = useAppTheme();
  // Gấu Nhỏ wears the look's hat himself; the other faces get it laid on top.
  if (id === "bear") return <Mascot size={size} className={className} />;
  const face =
    id === "bunny" ? (
      <Bunny size={size} className="h-full w-full" />
    ) : id === "kitty" ? (
      <Kitty size={size} className="h-full w-full" />
    ) : (
      <FriendFace friend={friendById(id.slice(7))} outfit={outfitOf(closet, id.slice(7))} size={size} className="h-full w-full" />
    );
  return (
    <span className={`relative inline-block ${className}`}>
      {face}
      <svg viewBox="0 0 120 120" className="pointer-events-none absolute inset-0 h-full w-full" overflow="visible" aria-hidden>
        <ThemeHat id={theme.id} />
      </svg>
    </span>
  );
}
