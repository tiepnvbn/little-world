import type { Metadata } from "next";
import { Together } from "@/games/together/Together";

export const metadata: Metadata = { title: "Chơi cùng bố mẹ – Little World" };

export default function TogetherPage() {
  return <Together />;
}
