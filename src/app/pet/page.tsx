import type { Metadata } from "next";
import { PetRoom } from "@/games/pet/PetRoom";

export const metadata: Metadata = { title: "Thú cưng – Little World", robots: { index: false } };

export default function PetPage() {
  return <PetRoom />;
}
