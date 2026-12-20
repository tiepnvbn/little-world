import type { Metadata } from "next";
import { TripFinish } from "@/components/kids-ui/TripFinish";

export const metadata: Metadata = { title: "Chuyến tàu hôm nay – Little World" };

export default function TripPage() {
  return <TripFinish />;
}
