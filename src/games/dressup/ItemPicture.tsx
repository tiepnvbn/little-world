"use client";

import { useEffect, useState } from "react";
import { useMyFriend } from "@/components/kids-ui/Avatar";
import { FRIENDS, ITEM_BY_ID } from "./wardrobe";
import { Icon3D } from "@/components/kids-ui/Icon3D";

/** A picture of one wardrobe item, drawn in the child's character's colours. */
export function ItemPicture({ id, className = "" }: { id: string; className?: string }) {
  const me = useMyFriend();
  const friend = me?.friend ?? FRIENDS[0];
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    const item = ITEM_BY_ID.get(id);
    if (!item) return;
    // three.js is loaded only when a picture is drawn, so screens that may show one (the
    // celebration, the home screen) do not download it up front.
    let live = true;
    const t = window.setTimeout(() => {
      void import("./thumbs").then(({ renderThumbs }) => {
        if (live) setSrc(renderThumbs([item], friend)?.get(id) ?? null);
      });
    }, 30);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [id, friend]);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={className} draggable={false} />
  ) : (
    <span className={`grid place-items-center text-5xl ${className}`} aria-hidden>
      <Icon3D e="🎁" />
    </span>
  );
}
