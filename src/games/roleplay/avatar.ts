import type { BodyLook } from "@/games/vocab/body/bodyModel";

/**
 * The child's character for the role-play games, kept on this device so every
 * role-play game starts with the same friend.
 */
export interface Avatar {
  kind: "boy" | "girl";
  shirt: number;
}

export const SHIRTS = [0x4d8df7, 0xef5350, 0x43a047, 0x9b5de5];
export const DEFAULT_AVATAR: Avatar = { kind: "boy", shirt: SHIRTS[0] };

const KEY = "lw-avatar";

export function loadAvatar(): Avatar {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Avatar> | null;
    if (raw && (raw.kind === "boy" || raw.kind === "girl") && SHIRTS.includes(raw.shirt as number)) return raw as Avatar;
  } catch {
    /* ignore */
  }
  return DEFAULT_AVATAR;
}

export function saveAvatar(a: Avatar) {
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* private mode */
  }
}

export function lookOf(a: Avatar): BodyLook {
  return a.kind === "girl" ? { shirt: a.shirt, hair: 0x3e2723, shorts: 0xf48fb1, pigtails: true } : { shirt: a.shirt };
}

export const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
