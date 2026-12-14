import type { Place } from "@/game-engine/world";

/**
 * A place's 3D artwork (rendered from scripts/art/models.js into
 * public/art/places/). Decorative: the place's name is always next to it.
 */
export function PlaceArt({ place, className = "" }: { place: Place; className?: string }) {
  return (
    // Static, pre-sized PNGs that the service worker caches; no image optimizer needed offline.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/art/places/${place.id}.png`} alt="" aria-hidden draggable={false} className={`object-contain drop-shadow-md select-none ${className}`} />
  );
}
