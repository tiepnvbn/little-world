import type { Metadata } from "next";
import { CalmCorner } from "@/games/calm/CalmCorner";

export const metadata: Metadata = { title: "Xem cùng Gấu – Little World" };

export default function CalmPage() {
  return <CalmCorner />;
}
