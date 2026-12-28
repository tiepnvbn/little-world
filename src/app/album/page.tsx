import type { Metadata } from "next";
import { StickerAlbum } from "@/components/kids-ui/StickerAlbum";

export const metadata: Metadata = { title: "Album hình dán – Little World", robots: { index: false } };

export default function AlbumPage() {
  return <StickerAlbum />;
}
