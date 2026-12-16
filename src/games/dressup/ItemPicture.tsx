"use client";

import { useEffect, useState } from "react";
import { useMyFriend } from "@/components/kids-ui/Avatar";
import { FRIENDS, ITEM_BY_ID } from "./wardrobe";
import { renderThumbs } from "./thumbs";

/** A picture of one wardrobe item, drawn in the child's character's colours. */
export function ItemPicture({ id, className = "" }: { id: string; className?: string }) {
  const me = useMyFriend();
  const friend = me?.friend ?? FRIENDS[0];
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    const item = ITEM_BY_ID.get(id);
    if (!item) return;
    const t = window.setTimeout(() => setSrc(renderThumbs([item], friend)?.get(id) ?? null), 30);
    return () => clearTimeout(t);
  }, [id, friend]);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={className} draggable={false} />
  ) : (
    <span className={`grid place-items-center text-5xl ${className}`} aria-hidden>
      🎁
    </span>
  );
}
