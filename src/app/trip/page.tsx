import type { Metadata } from "next";
import { TripFinish } from "@/components/kids-ui/TripFinish";

export const metadata: Metadata = { title: "Về đích – Little World" };

export default function TripPage() {
  return <TripFinish />;
}
