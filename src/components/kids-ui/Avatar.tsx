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
  const curls = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.95 + (i / 10) * 1.1);
    return [60 + Math.cos(a) * 42, 62 + Math.sin(a) * 40] as const;
  });
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-label={friend.vi}>
      {/* hair behind the head */}
      {hair === "long-hair" && <path d="M16 62 Q16 20 60 20 Q104 20 104 62 L108 116 L12 116 Z" fill={H} />}
      {hair === "pigtails" && (
        <>
          <ellipse cx="14" cy="76" rx="11" ry="18" fill={H} />
          <ellipse cx="106" cy="76" rx="11" ry="18" fill={H} />
          <circle cx="19" cy="58" r="5" fill="#FF6FA8" />
          <circle cx="101" cy="58" r="5" fill="#FF6FA8" />
        </>
      )}
      {hair === "ponytail" && <ellipse cx="102" cy="50" rx="12" ry="20" fill={H} transform="rotate(25 102 50)" />}
      {hair === "bun" && <circle cx="60" cy="20" r="15" fill={H} />}
      {hair === "curly-hair" && curls.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="13" fill={H} />)}
      {/* ears + head */}
      <circle cx="20" cy="68" r="8" fill={skin} />
      <circle cx="100" cy="68" r="8" fill={skin} />
      <circle cx="60" cy="66" r="40" fill={skin} />
      {/* fringe */}
      <path d="M19 64 Q18 24 60 24 Q102 24 101 64 Q92 42 70 40 Q64 48 52 42 Q30 42 19 64 Z" fill={H} />
      {/* face */}
      <ellipse cx="45" cy="70" rx="7" ry="8.5" fill="#2B1D18" />
      <ellipse cx="75" cy="70" rx="7" ry="8.5" fill="#2B1D18" />
      <circle cx="47.5" cy="67" r="2.6" fill="#fff" />
      <circle cx="77.5" cy="67" r="2.6" fill="#fff" />
      <circle cx="42.8" cy="73.5" r="1.2" fill="#fff" />
      <circle cx="72.8" cy="73.5" r="1.2" fill="#fff" />
      {friend.lashes && (
        <>
          <path d="M38.5 66 l-4.5 -2.5 M39.5 63 l-3 -4" stroke="#2B1D18" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M81.5 66 l4.5 -2.5 M80.5 63 l3 -4" stroke="#2B1D18" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="34" cy="83" rx="7" ry="5" fill="#FF8FA3" opacity="0.55" />
      <ellipse cx="86" cy="83" rx="7" ry="5" fill="#FF8FA3" opacity="0.55" />
      <path d="M54 85 q6 0 12 0 q-1 7 -6 7 q-5 0 -6 -7 Z" fill="#A8323E" />
      <path d="M56.5 89.5 q3.5 -2.5 7 0 q-1.5 2.5 -3.5 2.5 q-2 0 -3.5 -2.5 Z" fill="#FF8A95" />
      {glasses && (
        <g>
          <circle cx="45" cy="70" r="11.5" fill={glasses === "sunglasses" ? "#263238" : "none"} stroke={color(glasses)} strokeWidth="3" />
          <circle cx="75" cy="70" r="11.5" fill={glasses === "sunglasses" ? "#263238" : "none"} stroke={color(glasses)} strokeWidth="3" />
          <path d="M56.5 69 h7" stroke={color(glasses)} strokeWidth="3" />
        </g>
      )}
      {/* on the head */}
      {hat === "crown" && (
        <g>
          <path d="M36 34 L36 14 L46 24 L53 8 L60 22 L67 8 L74 24 L84 14 L84 34 Z" fill={color(hat)} stroke={shade(itemColorNum(friend, hat), 0.8)} strokeWidth="1.5" />
          <circle cx="60" cy="28" r="3.5" fill="#E53950" />
        </g>
      )}
      {hat === "cap" && (
        <g>
          <path d="M18 52 Q18 14 60 14 Q102 14 102 52 Z" fill={color(hat)} />
          <path d="M28 52 Q60 40 100 52 Q104 58 96 58 Q60 50 24 58 Q18 56 28 52 Z" fill={shade(itemColorNum(friend, hat), 0.8)} />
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
          <path d="M0 0 L-16 -10 L-16 10 Z" fill={color(hat)} />
          <path d="M0 0 L16 -10 L16 10 Z" fill={color(hat)} />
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
