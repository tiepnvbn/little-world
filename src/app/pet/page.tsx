import type { Metadata } from "next";
import { PetRoom } from "@/games/pet/PetRoom";

export const metadata: Metadata = { title: "Thú cưng – Little World" };

export default function PetPage() {
  return <PetRoom />;
}
