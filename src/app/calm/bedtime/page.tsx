import type { Metadata } from "next";
import { CalmCorner } from "@/games/calm/CalmCorner";

export const metadata: Metadata = { title: "Truyện trước khi ngủ – Little World", robots: { index: false } };

/** One story read aloud before goodnight, then the bear goes to sleep. */
export default function BedtimePage() {
  return <CalmCorner bedtime />;
}
