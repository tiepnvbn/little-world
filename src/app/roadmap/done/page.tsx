import type { Metadata } from "next";
import { RoadmapDone } from "@/components/kids-ui/RoadmapDone";

export const metadata: Metadata = { title: "Xong bài hôm nay – Little World" };

export default function RoadmapDonePage() {
  return <RoadmapDone />;
}
