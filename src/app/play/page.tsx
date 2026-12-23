import type { Metadata } from "next";
import { PlayCorner } from "@/components/kids-ui/PlayCorner";

export const metadata: Metadata = { title: "Góc chơi – Little World" };

export default function PlayPage() {
  return <PlayCorner />;
}
