import { FRIENDS, friendById, loadCloset, outfitOf, saveCloset } from "@/games/dressup/wardrobe";
import type { KidLook } from "@/games/dressup/kidFigure";

/**
 * The child's character in the role-play games: the friend they dressed in
 * Tủ đồ, in the same clothes. Older versions kept a separate boy/girl pick
 * under "lw-avatar"; it only chooses the first friend now.
 */

const OLD_KEY = "lw-avatar";
const CLOSET_KEY = "lw-dress-up";

/** The friend the child plays as. */
export function myFriendId(): string {
  try {
    if (localStorage.getItem(CLOSET_KEY) != null) return loadCloset().friend;
    const old = JSON.parse(localStorage.getItem(OLD_KEY) ?? "null") as { kind?: string } | null;
    if (old?.kind === "girl" || old?.kind === "boy") return old.kind;
  } catch {
    /* ignore */
  }
  return "boy";
}

/** Plays as this friend from now on, everywhere. */
export function chooseFriend(id: string) {
  saveCloset({ ...loadCloset(), friend: id });
}

export function kidLook(friendId: string): KidLook {
  const friend = friendById(friendId);
  return { friend, outfit: outfitOf(loadCloset(), friend.id) };
}

export const PLAYABLE = FRIENDS;
