import type { Metadata } from "next";
import { StickerAlbum } from "@/components/kids-ui/StickerAlbum";

export const metadata: Metadata = { title: "Album hình dán – Little World" };

export default function AlbumPage() {
  return <StickerAlbum />;
}
